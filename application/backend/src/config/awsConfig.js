
import 'dotenv/config';

import {
  SSMClient,
  GetParametersCommand,
} from '@aws-sdk/client-ssm';

import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from '@aws-sdk/client-secrets-manager';

// Detect AWS region
async function getInstanceRegion() {
  // Local development: read region from .env
  if (process.env.NODE_ENV === 'development') {
    if (!process.env.AWS_REGION) {
      throw new Error('AWS_REGION is missing from .env');
    }

    return process.env.AWS_REGION;
  }

  // Production: detect region using EC2 IMDSv2
  const tokenResponse = await fetch(
    'http://169.254.169.254/latest/api/token',
    {
      method: 'PUT',
      headers: {
        'X-aws-ec2-metadata-token-ttl-seconds': '21600',
      },
    }
  );

  if (!tokenResponse.ok) {
    throw new Error('Unable to obtain EC2 metadata token');
  }

  const token = await tokenResponse.text();

  const regionResponse = await fetch(
    'http://169.254.169.254/latest/meta-data/placement/region',
    {
      headers: {
        'X-aws-ec2-metadata-token': token,
      },
    }
  );

  if (!regionResponse.ok) {
    throw new Error('Unable to detect EC2 region');
  }

  return (await regionResponse.text()).trim();
}

export async function loadAwsConfig() {
  // 1. Identify the current AWS region
  const region = await getInstanceRegion();

  // 2. Identify the corresponding environment
  const environments = {
    'ap-south-1': 'primary',
    'ap-south-2': 'dr',
  };

  const environment = environments[region];

  if (!environment) {
    throw new Error(`Unsupported AWS region: ${region}`);
  }

  // 3. Initialize AWS SDK clients in the detected region
  const ssm = new SSMClient({ region });
  const secretsManager = new SecretsManagerClient({ region });

  // 4. Retrieve application parameters from Parameter Store
  const parameterNames = [
    `/techstore/${environment}/PORT`,
    `/techstore/${environment}/DB_HOST`,
    `/techstore/${environment}/DB_PORT`,
    `/techstore/${environment}/DB_NAME`,
    `/techstore/${environment}/AWS_REGION`,
    `/techstore/${environment}/S3_BUCKET_NAME`,
  ];

  const parameterResponse = await ssm.send(
    new GetParametersCommand({
      Names: parameterNames,
      WithDecryption: true,
    })
  );

  const parameters = {};

  for (const parameter of parameterResponse.Parameters ?? []) {
    parameters[parameter.Name.split('/').pop()] = parameter.Value;
  }

  // 5. Validate retrieved parameters
  if (parameterResponse.InvalidParameters?.length) {
    throw new Error(
      `Missing SSM parameters: ${parameterResponse.InvalidParameters.join(', ')}`
    );
  }

  const requiredParameters = [
    'PORT',
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'AWS_REGION',
    'S3_BUCKET_NAME',
  ];

  for (const name of requiredParameters) {
    if (!parameters[name]) {
      throw new Error(`SSM parameter is empty or missing: ${name}`);
    }
  }

  // Ensure the configured region matches the detected region
  if (parameters.AWS_REGION !== region) {
    throw new Error(
      `AWS region mismatch: detected ${region}, configured ${parameters.AWS_REGION}`
    );
  }

  // 6. Retrieve database credentials from Secrets Manager
  console.log('Retrieving database credentials...');
  const dbResponse = await secretsManager.send(
    new GetSecretValueCommand({
      SecretId: 'techstore/prod/db-credentials',
    })
  );
console.log('Database credentials retrieved successfully.');

  if (!dbResponse.SecretString) {
    throw new Error('Database secret does not contain a SecretString');
  }

  const dbCredentials = JSON.parse(dbResponse.SecretString);

  if (!dbCredentials.username || !dbCredentials.password) {
    throw new Error(
      'Database username or password is missing from Secrets Manager'
    );
  }

  // 7. Retrieve JWT signing secret from Secrets Manager
  console.log('Retrieving JWT secret...');
  const jwtResponse = await secretsManager.send(
    new GetSecretValueCommand({
      SecretId: 'techstore/jwt-secret',
    })
  );
  console.log('JWT secret retrieved successfully.');

  if (!jwtResponse.SecretString) {
    throw new Error('JWT secret does not contain a SecretString');
  }

  // 8. Return complete application configuration
  return {
    port: Number(parameters.PORT),
    dbHost: parameters.DB_HOST,
    dbPort: Number(parameters.DB_PORT),
    dbName: parameters.DB_NAME,
    dbUser: dbCredentials.username,
    dbPassword: dbCredentials.password,
    jwtSecret: jwtResponse.SecretString,
    awsRegion: region,
    s3BucketName: parameters.S3_BUCKET_NAME,
  };
}

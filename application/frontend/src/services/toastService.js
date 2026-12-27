const emitToast = (type, message) => {
  if (!message) return;

  window.dispatchEvent(
    new CustomEvent('app-toast', {
      detail: { type, message: String(message) },
    })
  );
};

export const toast = {
  success: (message) => emitToast('success', message),
  error: (message) => emitToast('error', message),
  info: (message) => emitToast('info', message),
};

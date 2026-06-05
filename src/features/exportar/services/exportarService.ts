export const exportarService = {
  generarReporteDiario: async (
    onProgress: (progreso: number) => void
  ): Promise<void> => {
    return new Promise((resolve) => {
      let progreso = 0;
      const interval = setInterval(() => {
        progreso += 5;
        onProgress(progreso);
        if (progreso >= 100) {
          clearInterval(interval);
          setTimeout(resolve, 1000);
        }
      }, 150);
    });
  }
};

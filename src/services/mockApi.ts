export const simulateLatency = <T>(data: T, ms: number = 500): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

export const simulateError = (ms: number = 500, message: string = "Something went wrong"): Promise<never> => {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));
};

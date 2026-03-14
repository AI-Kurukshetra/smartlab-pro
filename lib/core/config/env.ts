type EnvConfig = {
  appName: string;
  nodeEnv: string;
};

export function getEnvConfig(): EnvConfig {
  return {
    appName: process.env.APP_NAME ?? "smartlab-pro",
    nodeEnv: process.env.NODE_ENV ?? "development",
  };
}

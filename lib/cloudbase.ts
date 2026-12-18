import type { ICloudbase } from "@cloudbase/js-sdk/types";
import type { IPgOptions } from "@cloudbase/js-sdk/mysql";

type RdbClient = ReturnType<ReturnType<typeof import("@cloudbase/js-sdk/mysql").generatePGClient>>;
type CloudBaseWithRdb = {
  rdb: (options?: IPgOptions) => RdbClient;
};

const region = process.env.NEXT_PUBLIC_CLOUDBASE_REGION ?? "ap-shanghai";
let pgPromise: Promise<RdbClient> | undefined;

async function initializePg(): Promise<RdbClient> {
  const env = process.env.NEXT_PUBLIC_CLOUDBASE_ENV;
  const publishableKey = process.env.NEXT_PUBLIC_CLOUDBASE_PUBLISHABLE_KEY;
  if (!env || !publishableKey) throw new Error("CloudBase 环境变量缺失");

  const [{ default: cloudbase }, { registerMySQL }] = await Promise.all([
    import("@cloudbase/js-sdk"),
    import("@cloudbase/js-sdk/mysql"),
  ]);
  const app = cloudbase.init({ env, region, accessKey: publishableKey });
  if (typeof (app as unknown as CloudBaseWithRdb).rdb !== "function") {
    registerMySQL(app as unknown as ICloudbase);
  }

  // The PG RDB component queries PostgreSQL directly; no Cloud Function is invoked.
  return (app as unknown as CloudBaseWithRdb).rdb({ schema: "public" });
}

export function requirePg(): Promise<RdbClient> {
  pgPromise ??= initializePg();
  return pgPromise;
}

import { PrismaClient } from "@prisma/client";

/** Uploaded files: read one at a time to spare the memory, sorted by their own key. */
const BLOB_KEYS: Record<string, string> = { requestFileBlob: "fileId", internshipCv: "applicationId" };

/** Parents before children, so that every link finds its target. */
const MODELS = [
  "adminUser", "serviceItem", "package", "pricingSettings", "promotion", "specialist", "supportPlan",
  "clientProject", "academicRequest", "requestFile", "requestFileBlob", "requestNote", "quotation",
  "payment", "requestMessage", "statusChange", "testimonial", "credential",
  "internshipOffer", "internshipApplication", "internshipCv",
] as const;

type Table = {
  count(): Promise<number>;
  findMany(args: { skip: number; take: number; orderBy?: object }): Promise<object[]>;
  createMany(args: { data: object[] }): Promise<unknown>;
};
const table = (client: object, model: (typeof MODELS)[number]) => (client as Record<string, Table>)[model];

/**
 * Moving to another database: set DATABASE_URL and DIRECT_URL to the new one and
 * OLD_DATABASE_URL to the previous one. The next deploy copies everything, once:
 * nothing happens if the new database already holds data. The old one is only read.
 */
export async function copyOldDatabase(target: PrismaClient) {
  const url = process.env.OLD_DATABASE_URL;
  if (!url || url === process.env.DATABASE_URL) return;
  if (await target.serviceItem.count()) {
    console.log("OLD_DATABASE_URL ignored: the database already holds data.");
    return;
  }
  const old = new PrismaClient({ datasourceUrl: url });
  try {
    // All or nothing: a failed copy leaves the new database empty and stops the deploy.
    await target.$transaction(async (tx) => {
      for (const model of MODELS) {
        const take = model in BLOB_KEYS ? 1 : 500;
        const orderBy = { [BLOB_KEYS[model] ?? "id"]: "asc" };
        const total = await table(old, model).count();
        for (let skip = 0; skip < total; skip += take) {
          await table(tx, model).createMany({ data: await table(old, model).findMany({ skip, take, orderBy }) });
        }
        console.log(`Copied ${model}: ${total}`);
      }
    }, { timeout: 10 * 60 * 1000, maxWait: 30_000 });
  } finally {
    await old.$disconnect();
  }
}

import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");

const wait = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/**
 * Write a file through a temp file and a rename. On Windows (and especially in OneDrive folders) the rename can
 * fail with EPERM/EBUSY while a sync or antivirus scan holds the file, so retry briefly, then write in place.
 */
export function writeFileAtomic(file: string, data: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  for (let i = 0; i < 6; i++) {
    try {
      fs.renameSync(tmp, file);
      return;
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") throw e;
      wait(25 * (i + 1));
    }
  }
  try {
    fs.writeFileSync(file, data);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/*
 * A zip file of text files, for a download. Every file has the same date, so the same files
 * give the same bytes and a build changes nothing on its own. Node only.
 */
import { crc32, deflateRawSync } from "node:zlib";

/* 1 January 2026, as a zip file writes a date. */
const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

export function zip(files: { path: string; text: string }[]) {
  const parts: Buffer[] = [];
  const list: Buffer[] = [];
  let at = 0;
  for (const { path, text } of files) {
    const name = Buffer.from(path);
    const data = Buffer.from(text);
    const small = deflateRawSync(data, { level: 9 });
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4); // the version that opens it
    head.writeUInt16LE(0x0800, 6); // names are UTF-8
    head.writeUInt16LE(8, 8); // deflate
    head.writeUInt16LE(DATE, 12);
    head.writeUInt32LE(crc32(data), 14);
    head.writeUInt32LE(small.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26);
    /* The list at the end says the same again, and where the file starts. */
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    head.copy(entry, 6, 4, 30);
    entry.writeUInt32LE(at, 42);
    parts.push(head, name, small);
    list.push(entry, name);
    at += head.length + name.length + small.length;
  }
  const size = list.reduce((sum, one) => sum + one.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...list, end]);
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { presign } from "../src/s3.js";

// AWS SigV4 documentation example: presigned GET for examplebucket/test.txt.
test("presign matches the AWS SigV4 reference vector", async () => {
  const url = await presign({
    method: "GET", url: "https://examplebucket.s3.amazonaws.com/test.txt", expires: 86400,
    creds: { accessKeyId: "AKIAIOSFODNN7EXAMPLE", secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", region: "us-east-1" },
    now: new Date("2013-05-24T00:00:00Z"),
  });
  assert.match(url, /X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404$/);
});

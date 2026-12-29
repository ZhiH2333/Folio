import { workerData, parentPort } from "node:worker_threads";
import { generate } from "./generate";
import { Problem } from "./store";
try {
  parentPort!.postMessage(generate(workerData.root, workerData.parent));
} catch (e) {
  parentPort!.postMessage({
    error: e instanceof Problem ? e.message : "生成失敗，請檢查檔案與輸出權限",
  });
}

import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "峰值QPS估算";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "qps_calc",
    description: "峰值QPS估算：按参数精确计算，返回详细结果。",
    parameters: {"dau":{"type":"number","required":true,"description":"日活用户数"},"requests_per_user":{"type":"number","required":true,"description":"每用户日均请求数"},"peak_pct":{"type":"number","description":"峰值占日请求比例%，默认10"},"peak_hours":{"type":"number","description":"峰值持续小时，默认4"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const dau = Number(a.dau), requests = Number(a.requests_per_user), peakPct = Number(a.peak_pct || 10) / 100, peakHours = Number(a.peak_hours || 4);
  const daily = dau * requests;
  const peakQps = daily * peakPct / (peakHours * 3600);
  return { output: { dau, daily_requests: daily, peak_qps: r2(peakQps), note: "峰值QPS估算：日请求量×峰值占比/峰值时段秒数。通常峰值占日请求10%、集中在4小时。" } };
})(args),
  }));
}

export { apply, inject, name };

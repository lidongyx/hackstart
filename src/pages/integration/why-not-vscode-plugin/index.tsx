import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {ArrowRight} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

export default function WhyNotVsCodePluginPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="why-not-vscode-plugin"
      title="为什么不推荐通过 VS Code 插件方式使用 GPT"
      description="从原生协议与能力折损、Token 消耗翻倍、配置冲突频发、权限安全风险和场景定位 5 个维度，讲清为什么推荐 ChatGPT 桌面端而非 VS Code 第三方插件。"
      lead={
        <>
          很多教程一上来就让人安装 VS Code，再往里面装 Cline、Roo Code、Continue 等第三方插件接 API。但实际跑下来，无论你是职场办公人还是日常写代码的开发者，
          <strong>在 2026 年通过 VS Code 插件接 GPT 都是体验最折腾、花钱最多、踩坑最密集的方案</strong>。
        </>
      }>
      <section className={styles.card}>
        <h2>不推荐 VS Code 第三方插件接 GPT 的 5 大核心原因</h2>
        <div className={styles.gridTwo}>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>原因 01 · 能力折损</span>
            <h3>吃不到官方原生 Agent 与协议优化</h3>
            <p>
              ChatGPT（Codex）桌面端原生走官方 <code>responses</code> 协议与官方深度调教的 Agent 工具链（上下文自动压缩、沙盒审批、原生文件/终端与桌面能力）。而多数 VS Code 第三方插件依然套壳旧的 Chat Completions（<code>/v1</code>）和自研提示词循环，同样是 Pro 20x 通道，在插件里经常变“笨”、变慢。
            </p>
          </div>

          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>原因 02 · 烧钱翻倍</span>
            <h3>Token 虚耗严重，容易陷入死循环</h3>
            <p>
              第三方编辑器插件往往每轮都把极长的系统提示词、整个工作区文件树、打开标签页内容反复打包发送，且缺乏官方级 Prompt Cache 与上下文压缩策略。同样一个任务，插件消耗的 Token 常常是 ChatGPT 桌面端的 <strong>2–5 倍</strong>，遇到报错还会自动循环重试悄悄烧空余额。
            </p>
          </div>

          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>原因 03 · 折腾配置</span>
            <h3>接口路径、字段与版本冲突频发</h3>
            <p>
              每个插件配置项各叫各的名字（Base URL、API Base、Host/Path），一会儿报 <code>/v1/v1</code> 重复拼接，一会儿不支持推理参数，插件今天升级明天字段失效；而 ChatGPT 桌面端配合 CC Switch 只需 <code>https://ip2.hackstart.org</code> 一次配好长期稳定。
            </p>
          </div>

          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>原因 04 · 权限边界模糊</span>
            <h3>工作区敏感文件暴露风险高</h3>
            <p>
              插件市场生态良莠不齐，部分非官方 <code>.vsix</code> 或激进自动模式插件会静默扫描整个项目文件夹甚至读取环境变量密钥；同时开启多个 AI 插件还会抢快捷键、抢文件锁，导致编辑器卡顿崩溃。
            </p>
          </div>
        </div>

        <div className={styles.miniCard} style={{marginTop: '14px'}}>
          <span className={styles.stepBadge}>原因 05 · 场景完全错配</span>
          <h3>职场办公与多任务交付根本不需要笨重的程序员 IDE</h3>
          <p>
            如果你是用 AI 做 PPT、洗 Excel、批处理 PDF、整理方案、写汇报或搭工作流，VS Code 满屏的代码目录、Git 图标、终端弹窗和英文设置只会制造极高的劝退门槛。使用独立的 ChatGPT 桌面端，界面干净、按任务分线程、交付直接看成果，学习成本直降 80%。
          </p>
        </div>
      </section>

      <section className={styles.card}>
        <h2>直观对比：ChatGPT 桌面端 + CC Switch vs VS Code 插件</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>对比项</th>
                <th>ChatGPT 桌面端 + CC Switch（强烈推荐）</th>
                <th>VS Code + 第三方 GPT 插件（不推荐）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>上手与配置耗时</strong></td>
                <td>约 3–5 分钟，控制台一键“导入 CCS”即可</td>
                <td>装 IDE + 找插件 + 逐项试 Base URL / 模型名，极易报错</td>
              </tr>
              <tr>
                <td><strong>Pro 20x 能力发挥</strong></td>
                <td>原生 <code>responses</code> 协议，满血推理与官方工具链</td>
                <td>第三方提示词模拟封装，工具调用与长上下文体验明显折损</td>
              </tr>
              <tr>
                <td><strong>Token 消耗效率</strong></td>
                <td>官方上下文压缩与缓存优化，费用可控</td>
                <td>每轮夹带冗长系统提示词与多文件，账单容易暴涨</td>
              </tr>
              <tr>
                <td><strong>多任务与手机远控</strong></td>
                <td>独立线程并发 + 原生支持 T3 Code / Orca 远程控制</td>
                <td>绑死在单台电脑编辑器窗口内，切项目卡顿且不便远控</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Callout title="如果你本身是程序员，最顺手的黄金分工是什么？" tone="success">
        <strong>把“指挥 AI 干活”和“人工精修查看”拆开：</strong>
        用 <strong>ChatGPT 桌面端（或搭配 T3 Code / Orca）</strong>专注驱动 Pro 20x Agent 完成需求分析、多文件修改、测试与审查；<strong>VS Code 只用来清爽地看代码、看 Git Diff 和偶尔手动微调几行</strong>。两件事解耦后，编辑器不卡顿、Token 更省、Agent 成功率反而高出一大截。
        <div style={{marginTop: '10px'}}>
          <Link className={styles.primaryBtn} to="/integration/step-1-register/">
            回到第 1 步，用推荐方案 5 分钟配好
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </Callout>
    </IntegrationPageShell>
  );
}

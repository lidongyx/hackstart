import React, {type ReactNode} from 'react';
import {Activity, ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  CodeCard,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

const FIRST_READONLY_PROMPT = `请用中文简要概括我当前打开的这个文件夹里有哪些文件，它们大概分别是什么内容。先只看不改，不要修改或删除任何文件。`;

const SUPPORT_TEMPLATE = `软件名称与版本（ChatGPT 桌面端 / CC Switch）：
操作系统（macOS M 芯片 / Intel / Windows）：
填写的 API 地址（Base URL）：https://ip2.hackstart.org
使用的模型名称：
遇到的错误码或报错截图文字：
浏览器能否打开 https://ip2.hackstart.org/health：
HackStart 控制台“使用记录”是否出现调用日志：`;

export default function Step4ChatgptSetupPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="step-4-chatgpt-setup"
      title="第 4 步：ChatGPT 的配置与基础事项"
      description="完成 CC Switch 配置后首次启动 ChatGPT 桌面端的注意事项、只读连通测试、安全工作目录设置、用量查看与高频报错排查。"
      lead={
        <>
          通过 CC Switch 切换好 HackStart 后，重新打开 ChatGPT 桌面端就正式进入使用阶段。这一页汇总了<strong>首次启动注意、只读连通性测试、日常省钱配置习惯与常见报错速查</strong>。
        </>
      }
      showEndpointBar>
      <section className={styles.card}>
        <h2>1. 首次启动的耐心等待与只读连通测试</h2>
        <ul>
          <li><strong>首次初始化会稍慢：</strong>第一次连上 API 启动时，软件需要初始化本地运行环境，等待 <strong>1–3 分钟</strong> 属于正常现象，请勿反复强杀或狂点重试。</li>
          <li><strong>先建一个专用测试文件夹：</strong>不要一上来就打开整个桌面或 C 盘根目录。在电脑上新建一个干净的工作文件夹（如 <code>AI-Work</code>），放一两份脱敏文档再在 ChatGPT 桌面端里打开它。</li>
          <li><strong>发第一条只读测试指令：</strong>复制下面指令发送，确认同时满足 3 个成功标志：① 软件正常中文回复；② <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">HackStart 控制台</a>「使用记录」里出现对应请求；③ 没有改动本地文件。</li>
        </ul>
        <CodeCard title="首次最小可用性测试指令（只读不改文件，安全测通）" code={FIRST_READONLY_PROMPT} />
      </section>

      <section className={styles.card}>
        <h2>2. 日常配置与基础使用铁律</h2>
        <div className={styles.gridTwo}>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>权限安全</span>
            <h3>划清工作目录与人工审批边界</h3>
            <p>
              始终把 AI 限制在独立工作目录内；遇到批量重命名、批量删除、发邮件、运行陌生命令前，先让 AI 输出执行计划由你确认后再放行。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>模型与档位</span>
            <h3>轻任务用标准档，攻坚用高推理</h3>
            <p>
              日常改写润色、整理会议纪要与简单文档处理选默认中等推理即可，速度快又省 Token；面对跨表对账、复杂长方案与多文件重构再调高推理档位。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>成本与用量</span>
            <h3>养成看“使用记录”与小样本试跑习惯</h3>
            <p>
              批量处理 100 份文件前，先拿 3 份样本试跑满意再全量执行；长方案先让 AI 出大纲你确认后再写全文，大幅减少返工 Token 消耗。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>多端分 Key</span>
            <h3>不同电脑 / 用途建独立 Key</h3>
            <p>
              公司电脑、家里电脑和给同事测试分别创建独立 API Key 并按需设置额度上限，一旦出现异常消耗能立刻定位到具体设备。
            </p>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h2>3. 高频报错 1 分钟速查表</h2>
        <p>
          报错时切勿连续疯狂重试。第一步先在浏览器打开{' '}
          <a href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
            https://ip2.hackstart.org/health <Activity size={13} style={{verticalAlign: '-2px'}} aria-hidden="true" />
          </a>{' '}
          确认网络通畅，再看{' '}
          <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">
            HackStart 控制台使用记录 <ExternalLink size={13} style={{verticalAlign: '-2px'}} aria-hidden="true" />
          </a>{' '}
          是否有请求到达：
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>报错现象</th>
                <th>最常见原因</th>
                <th>最快解决方法</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>401 / Unauthorized</strong></td>
                <td>API Key 粘贴不完整、前后有空格，或 Key 已被禁用/删除</td>
                <td>重新复制完整 <code>sk-...</code>，核对控制台状态为“活跃”，并在 CC Switch 确认当前选中的是 HackStart</td>
              </tr>
              <tr>
                <td><strong>403 / Permission denied</strong></td>
                <td>创建 Key 时漏选了<strong>所属分组</strong>、分组不含该模型，或账户余额/单 Key 额度已用完</td>
                <td>回控制台检查 Key 分组与账户余额；必要时新建一个已选分组的 Key 重新导入</td>
              </tr>
              <tr>
                <td><strong>404 / model not found</strong></td>
                <td>Base URL 误加了 <code>/v1</code>，或选择了当前分组未开放的模型名</td>
                <td>核对 CC Switch 中地址必须是 <code>https://ip2.hackstart.org</code>（<strong>不加 /v1</strong>），改完彻底重启 ChatGPT 桌面端</td>
              </tr>
              <tr>
                <td><strong>控制台完全没有调用记录</strong></td>
                <td>请求根本没发到 HackStart（常见于改完 CC Switch 没彻底退出重启，或本机代理/防火墙拦截）</td>
                <td>彻底退出 ChatGPT（含 Windows 右下角托盘）再重开；先关闭冲突的系统代理测试直连</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CodeCard title="仍需协助时，复制以下排查信息发给客服/交流群（切勿发送 API Key）" code={SUPPORT_TEMPLATE} />
      </section>

      <Callout title="基础接入已全部完成！" tone="success">
        现在你的 ChatGPT 桌面端已经通过 CC Switch 稳连 HackStart Pro 20x 中转通道。如果想在出门通勤时用手机远程给家里电脑派活，欢迎继续看下一页的 <strong>T3 Code / Orca 国内远程控制桌面端 Agent</strong> 指南。
      </Callout>
    </IntegrationPageShell>
  );
}

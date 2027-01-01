import * as React from "react";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  Command,
  Drawer,
  Field,
  Grid,
  Input,
  Pagination,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Segmented,
  Select,
  Slider,
  SourceBadge,
  Stack,
  Row,
  StatusBadge,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Timeline,
  Tooltip,
  Tree,
  useToast,
} from "@ui-hub/ui";
import {
  AppShell,
  BulkBar,
  ConfirmDialog,
  DataTable,
  Detail,
  FormShell,
  Kpi,
  PageState,
  Queue,
  ReadoutStrip,
  Section,
  Sidebar,
  StatCard,
  Toc,
  Topbar,
  WorkbenchPanel,
} from "@ui-hub/patterns";
import type { TreeNode } from "@ui-hub/ui";
import { demoRows } from "./demos";

const wrap: React.CSSProperties = { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" };

/* ---------- form controls ---------- */
function CheckboxDemo() {
  const [on, setOn] = React.useState(true);
  return (
    <Stack gap={3}>
      <Checkbox label="记住登录" defaultChecked />
      <Checkbox
        label="显示答案"
        description="学生提交后立即展示解析"
        checked={on}
        onCheckedChange={setOn}
      />
      <Checkbox label="选中一部分" indeterminate />
      <Checkbox label="禁用" disabled />
      <Checkbox label="小号" size="sm" defaultChecked />
    </Stack>
  );
}

function SwitchDemo() {
  const [on, setOn] = React.useState(true);
  return (
    <Stack gap={3}>
      <Switch checked={on} onCheckedChange={setOn} label={on ? "通知已开启" : "通知已关闭"} />
      <div style={wrap}>
        <Switch defaultChecked size="sm" label="紧凑" />
        <Switch disabled label="禁用" />
        <Switch defaultChecked disabled label="禁用且开启" />
      </div>
    </Stack>
  );
}

function SegmentedDemo() {
  const [range, setRange] = React.useState("week");
  return (
    <Stack gap={3}>
      <Segmented
        value={range}
        onValueChange={setRange}
        label="时间范围"
        options={[
          { value: "day", label: "日" },
          { value: "week", label: "周" },
          { value: "month", label: "月" },
          { value: "term", label: "学期" },
        ]}
      />
      <Segmented
        defaultValue="all"
        size="sm"
        options={[
          { value: "all", label: "全部" },
          { value: "mine", label: "我的" },
          { value: "archived", label: "已归档" },
        ]}
      />
    </Stack>
  );
}

function SliderDemo() {
  const [v, setV] = React.useState(60);
  return (
    <Stack gap={4} style={{ maxWidth: 360 }}>
      <Field label="及格线">
        <Slider value={v} onValueChange={setV} showValue />
      </Field>
      <Slider defaultValue={30} max={50} step={5} />
      <Slider defaultValue={0} max={100} disabled />
    </Stack>
  );
}

function CommandDemo() {
  const [last, setLast] = React.useState("—");
  return (
    <Stack gap={3}>
      <Command
        items={[
          { id: "new-student", label: "新建学生", group: "常用", keywords: ["student", "add"], shortcut: "⌘N" },
          { id: "new-class", label: "新建班级", group: "常用", shortcut: "⌘B" },
          { id: "goto-schedule", label: "打开课表", group: "导航", keywords: ["schedule"] },
          { id: "goto-homework", label: "打开作业", group: "导航", keywords: ["homework"] },
          { id: "export", label: "导出成绩单", group: "数据", disabled: true },
        ]}
        trigger={<Button variant="outline">⌘K 打开命令面板</Button>}
        onSelect={(it) => setLast(it.label)}
      />
      <span style={{ fontSize: 12, color: "var(--uh-fg-muted)" }}>最近选择：{last}</span>
    </Stack>
  );
}

/* ---------- data display ---------- */
function TreeDemo() {
  const items: TreeNode[] = [
    {
      id: "g7",
      label: "七年级",
      children: [
        { id: "g7-1", label: "七年级 1 班" },
        { id: "g7-2", label: "七年级 2 班" },
      ],
    },
    {
      id: "g8",
      label: "八年级",
      children: [
        { id: "g8-1", label: "八年级 1 班" },
        { id: "g8-2", label: "八年级 2 班", disabled: true },
      ],
    },
  ];
  const [sel, setSel] = React.useState<string | null>("g7-1");
  return (
    <div style={{ maxWidth: 320 }}>
      <Tree items={items} defaultExpandAll selected={sel} onSelect={setSel} />
    </div>
  );
}

function ConfirmDemo() {
  const [busy, setBusy] = React.useState(false);
  return (
    <Stack gap={3}>
      <ConfirmDialog
        trigger={<Button tone="danger">删除学生</Button>}
        title="确认删除该学生？"
        description="删除后档案、成绩与作业记录都会一并移除，且不可恢复。"
        confirmLabel="删除"
        tone="danger"
        onConfirm={() => undefined}
      />
      <ConfirmDialog
        trigger={<Button variant="outline">发布讲义</Button>}
        title="发布到班级？"
        description="发布后班级学生立即可见。"
        confirmLabel={busy ? "发布中…" : "发布"}
        tone="brand"
        loading={busy}
        onConfirm={() => {
          setBusy(true);
          window.setTimeout(() => setBusy(false), 800);
        }}
      />
    </Stack>
  );
}

function DrawerDemo() {
  return (
    <Drawer
      trigger={<Button variant="outline">打开抽屉</Button>}
      title="学生详情"
      description="右侧滑出，带遮罩与 Esc 关闭"
      footer={
        <>
          <Button variant="ghost">取消</Button>
          <Button>保存</Button>
        </>
      }
    >
      <Stack gap={3}>
        <Field label="姓名">
          <Input defaultValue="张同学" />
        </Field>
        <Field label="班级">
          <Select
            options={[
              { value: "g7c3", label: "七年级 3 班" },
              { value: "g8c1", label: "八年级 1 班" },
            ]}
          />
        </Field>
      </Stack>
    </Drawer>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <Row gap={2}>
      <Button size="sm" onClick={() => toast({ message: "已保存", description: "学生档案已更新", tone: "success" })}>
        成功提示
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => toast({ message: "同步失败", tone: "danger", action: { label: "重试", onClick: () => undefined } })}
      >
        带操作
      </Button>
      <Button size="sm" variant="ghost" onClick={() => toast({ message: "新消息", tone: "info" })}>
        信息
      </Button>
    </Row>
  );
}

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <Button
      size="sm"
      onClick={() => toast({ message: "已保存", description: "学生档案已更新", tone: "success" })}
    >
      弹一条 toast
    </Button>
  );
}

function SidebarDemo() {
  const [active, setActive] = React.useState("students");
  const [collapsed, setCollapsed] = React.useState(false);
  return (
    <div
      style={{
        height: 340,
        display: "flex",
        border: "1px solid var(--uh-border)",
        borderRadius: "var(--uh-radius-card)",
        overflow: "hidden",
      }}
    >
      <Sidebar
        brand="mtc 中台"
        footer="v0.1 · ui-hub"
        activeId={active}
        onNavigate={(id) => setActive(id)}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        groups={[
          {
            label: "教学",
            items: [
              { id: "students", label: "学生", icon: "◉", badge: "1284" },
              { id: "classes", label: "班级", icon: "▤" },
              { id: "schedule", label: "课表", icon: "◷" },
            ],
          },
          {
            label: "资料",
            items: [
              { id: "handouts", label: "讲义", icon: "▣" },
              { id: "bank", label: "题库", icon: "◈", badge: "new" },
            ],
          },
        ]}
      />
      <div style={{ flex: 1, padding: 16, background: "var(--uh-bg-canvas)" }}>当前：{active}</div>
    </div>
  );
}

function TopbarDemo() {
  return (
    <Topbar
      title="学生管理"
      breadcrumb={
        <Breadcrumb
          items={[
            { label: "首页", href: "#/" },
            { label: "学生管理", current: true },
          ]}
        />
      }
      right={
        <>
          <Button size="sm" variant="outline">
            导出
          </Button>
          <Button size="sm">添加学生</Button>
        </>
      }
      user={
        <>
          <Avatar name="张老师" size="sm" status="online" />
          <span>张老师</span>
        </>
      }
    />
  );
}

function TocDemo() {
  const [active, setActive] = React.useState("intro");
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <Toc
        items={[
          { id: "intro", label: "介绍" },
          { id: "install", label: "安装" },
          { id: "api", label: "API", level: 2 },
          { id: "examples", label: "示例", level: 2 },
          { id: "faq", label: "常见问题" },
        ]}
        activeId={active}
        onSelect={setActive}
      />
      <span style={{ fontSize: 12, color: "var(--uh-fg-muted)" }}>当前小节：{active}</span>
    </div>
  );
}

function AppShellDemo() {
  return (
    <AppShell
      sidebar={
        <Sidebar
          brand="mtc"
          activeId="students"
          groups={[
            {
              items: [
                { id: "overview", label: "概览", icon: "◉" },
                { id: "students", label: "学生", icon: "▤" },
                { id: "classes", label: "班级", icon: "▣" },
              ],
            },
          ]}
        />
      }
      topbar={
        <Topbar
          title="学生管理"
          breadcrumb={
            <Breadcrumb
              items={[
                { label: "首页", href: "#/" },
                { label: "学生管理", current: true },
              ]}
            />
          }
          right={
            <Button size="sm" variant="outline">
              导出
            </Button>
          }
        />
      }
      aside={
        <Stack gap={2}>
          <strong>快捷入口</strong>
          <span style={{ color: "var(--uh-fg-muted)" }}>导入班级</span>
          <span style={{ color: "var(--uh-fg-muted)" }}>批量导出</span>
        </Stack>
      }
    >
      <Grid cols={2} gap={3}>
        <Kpi label="在读学生" value="42" unit="人" />
        <Kpi label="平均分" value="82.4" delta={{ value: "+1.8", direction: "up", tone: "success" }} />
      </Grid>
    </AppShell>
  );
}

function FormShellDemo() {
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <FormShell
      title="新建学生"
      description="填写基本信息，提交后立即生效。"
      columns={2}
      loading={busy}
      error={err}
      onCancel={() => undefined}
      onSubmit={() => {
        setBusy(true);
        setErr(null);
        window.setTimeout(() => {
          setBusy(false);
          setErr("学号已存在，请修改后再提交。");
        }, 600);
      }}
    >
      <Field label="姓名" required>
        <Input placeholder="学生姓名" />
      </Field>
      <Field label="学号" required error="已存在">
        <Input aria-invalid="true" placeholder="如 S001" />
      </Field>
      <Field label="班级">
        <Select
          options={[
            { value: "g7c3", label: "七年级 3 班" },
            { value: "g8c1", label: "八年级 1 班" },
          ]}
        />
      </Field>
      <Field label="家长电话" hint="11 位手机号">
        <Input placeholder="13800000000" />
      </Field>
    </FormShell>
  );
}

function QueueDemo() {
  return (
    <Queue
      title="待批改队列"
      description="42 份提交，按截止时间排序"
      actions={<Button size="sm">批量批改</Button>}
      stats={
        <Row gap={2}>
          <Badge tone="warning">待批改 12</Badge>
          <Badge tone="success">已完成 30</Badge>
          <Badge>草稿 0</Badge>
        </Row>
      }
      filters={
        <>
          <Input placeholder="搜学生姓名" style={{ maxWidth: 200 }} />
          <Select
            options={[
              { value: "all", label: "全部班级" },
              { value: "g7c3", label: "七年级 3 班" },
            ]}
          />
        </>
      }
      table={
        <DataTable
          rowKey="id"
          rows={demoRows}
          columns={[
            { key: "id", title: "学号", width: 90 },
            { key: "name", title: "姓名" },
            { key: "cls", title: "班级" },
            {
              key: "state",
              title: "状态",
              render: (r) => (
                <StatusBadge tone={r.state === "在读" ? "success" : "warning"}>{r.state}</StatusBadge>
              ),
            },
          ]}
        />
      }
      detail={
        <Stack gap={2}>
          <strong>李同学</strong>
          <span style={{ color: "var(--uh-fg-muted)" }}>七年级 5 班 · S002</span>
          <span>第 3 节 · 一次函数</span>
        </Stack>
      }
      bulkBar={<BulkBar count={2} actions={<Button size="sm" variant="outline">导出</Button>} />}
      footer={<Pagination page={1} pageCount={4} size="sm" onPageChange={() => undefined} />}
    />
  );
}

/* ---------- demo map ---------- */
const extraDemos: Record<string, () => React.ReactNode> = {
  checkbox: () => <CheckboxDemo />,
  switch: () => <SwitchDemo />,
  radio: () => (
    <RadioGroup defaultValue="24" label="班型">
      <Radio value="24" label="24 人小班" description="互动更充分" />
      <Radio value="12" label="12 人精品班" />
      <Radio value="1" label="一对一" />
    </RadioGroup>
  ),
  segmented: () => <SegmentedDemo />,
  avatar: () => (
    <Row gap={3}>
      <Avatar name="张同学" status="online" />
      <Avatar name="李同学" size="lg" tone="brand" status="busy" />
      <Avatar name="Mia Chen" size="sm" tone="info" />
      <Avatar src="./nonexistent-avatar.png" name="王同学" />
      <AvatarGroup max={3}>
        <Avatar name="甲" size="sm" />
        <Avatar name="乙" size="sm" />
        <Avatar name="丙" size="sm" />
        <Avatar name="丁" size="sm" />
        <Avatar name="戊" size="sm" />
      </AvatarGroup>
    </Row>
  ),
  slider: () => <SliderDemo />,
  progress: () => (
    <Stack gap={3} style={{ maxWidth: 420 }}>
      <Progress value={72} showValue label="批改进度" />
      <Progress value={100} tone="success" showValue label="同步完成" />
      <Progress value={45} tone="warning" size="sm" />
      <Progress indeterminate label="正在拉取数据" />
    </Stack>
  ),
  command: () => <CommandDemo />,
  grid: () => (
    <Grid cols={3} gap={3}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          style={{
            padding: "var(--uh-space-3)",
            border: "1px solid var(--uh-border)",
            borderRadius: "var(--uh-radius-control)",
            background: "var(--uh-bg-subtle)",
          }}
        >
          格子 {i}
        </div>
      ))}
    </Grid>
  ),
  pagination: () => <PaginationDemo />,
  kpi: () => (
    <Grid minColWidth="220px" gap={3}>
      <Kpi
        label="在读学生"
        value="1,284"
        unit="人"
        delta={{ value: "+4.2%", direction: "up", tone: "success", label: "较上月" }}
        icon="★"
      />
      <Kpi
        label="本周课时"
        value="86"
        unit="节"
        delta={{ value: "−2.1%", direction: "down", tone: "warning" }}
        progress={64}
      />
    </Grid>
  ),
  "stat-card": () => (
    <Grid cols={2} gap={3}>
      <StatCard
        title="续报率"
        value="78.5%"
        caption="按本学期统计"
        icon="↗"
        tone="brand"
        trend={<Badge tone="success">+3.1%</Badge>}
      />
      <StatCard
        title="待处理线索"
        value="23"
        caption="今天新增 5 条"
        actions={
          <Button size="sm" variant="outline">
            查看
          </Button>
        }
      />
    </Grid>
  ),
  "readout-strip": () => (
    <ReadoutStrip
      items={[
        {
          label: "平均分",
          value: "82.4",
          unit: "分",
          delta: { value: "+1.8", direction: "up", tone: "success" },
          tone: "brand",
        },
        { label: "及格率", value: "94", unit: "%", tone: "success" },
        { label: "作业提交", value: "37/42", hint: "5 人未交", tone: "warning" },
      ]}
    />
  ),
  tree: () => <TreeDemo />,
  timeline: () => (
    <Timeline
      items={[
        { id: "1", title: "提交作业", time: "09:12", description: "张同学提交了数学讲义第 3 节", tone: "success" },
        { id: "2", title: "批改完成", time: "10:03", tone: "brand" },
        { id: "3", title: "家长查看", time: "18:20", description: "尚未查看", tone: "warning" },
      ]}
    />
  ),
  "source-badge": () => (
    <div style={wrap}>
      <SourceBadge source="handout" />
      <SourceBadge source="web" label="某网页" href="#/components/source-badge" />
      <SourceBadge source="book" />
      <SourceBadge source="db" />
      <SourceBadge source="ai" />
      <SourceBadge source="sheet" />
    </div>
  ),
  "confirm-dialog": () => <ConfirmDemo />,
  drawer: () => <DrawerDemo />,
  toast: () => <ToastDemo />,
  tooltip: () => (
    <Row gap={3}>
      <Tooltip content="顶部提示">
        <Button variant="outline" size="sm">
          上
        </Button>
      </Tooltip>
      <Tooltip content="右侧提示" side="right">
        <Button variant="outline" size="sm">
          右
        </Button>
      </Tooltip>
      <Tooltip content="底部提示" side="bottom">
        <Button variant="outline" size="sm">
          下
        </Button>
      </Tooltip>
      <Tooltip content="左侧提示" side="left">
        <Button variant="outline" size="sm">
          左
        </Button>
      </Tooltip>
    </Row>
  ),
  popover: () => (
    <Popover trigger={<Button variant="outline">筛选</Button>} title="按状态筛选">
      <Stack gap={2}>
        <Checkbox label="在读" defaultChecked />
        <Checkbox label="休学" />
        <Checkbox label="结课" />
      </Stack>
    </Popover>
  ),
  "page-state": () => (
    <Stack gap={3}>
      <PageState tone="loading" title="正在加载学生列表…" description="稍等片刻" />
      <PageState
        tone="empty"
        title="还没有数据"
        description="先添加学生，或者导入班级。"
        action={
          <Button size="sm" variant="outline">
            添加学生
          </Button>
        }
      />
      <PageState
        tone="error"
        title="加载失败"
        description="网络开小差了"
        code="ERR_FETCH_500"
        action={
          <Button size="sm" variant="outline">
            重试
          </Button>
        }
      />
      <Grid cols={2} gap={3}>
        <PageState tone="forbidden" title="没有权限" description="当前账号无权查看该班级" />
        <PageState tone="success" title="全部提交" description="42/42 已提交作业" />
      </Grid>
    </Stack>
  ),
  tabs: () => (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">概览</TabsTrigger>
        <TabsTrigger value="schedule">课表</TabsTrigger>
        <TabsTrigger value="homework">作业</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">班级概览内容</TabsContent>
      <TabsContent value="schedule">课表内容</TabsContent>
      <TabsContent value="homework">作业内容</TabsContent>
    </Tabs>
  ),
  sidebar: () => <SidebarDemo />,
  topbar: () => <TopbarDemo />,
  breadcrumb: () => (
    <Stack gap={3}>
      <Breadcrumb
        items={[
          { label: "首页", href: "#/" },
          { label: "学生管理", href: "#/components/breadcrumb" },
          { label: "张同学", current: true },
        ]}
      />
      <Breadcrumb
        items={[
          { label: "首页", href: "#/" },
          { label: "教学" },
          { label: "班级" },
          { label: "七年级 3 班" },
          { label: "学生" },
          { label: "张同学", current: true },
        ]}
        maxItems={3}
      />
    </Stack>
  ),
  toc: () => <TocDemo />,
  "app-shell": () => <AppShellDemo />,
  detail: () => (
    <Detail
      title="张同学"
      description="七年级 3 班 · 学号 S001"
      back={
        <a href="#/components/detail" style={{ color: "var(--uh-brand)" }}>
          ← 返回学生列表
        </a>
      }
      actions={
        <>
          <Button size="sm" variant="outline">
            编辑
          </Button>
          <Button size="sm">查看成绩</Button>
        </>
      }
      fields={[
        { label: "学号", value: "S001", mono: true },
        { label: "班级", value: "七年级 3 班" },
        { label: "家长电话", value: "138****0021", mono: true },
        { label: "备注", value: "参加数学竞赛集训队", span: "full" },
      ]}
      aside={
        <Stack gap={2}>
          <StatusBadge tone="success">在读</StatusBadge>
          <span>最近出勤：98%</span>
          <span>作业提交：37/42</span>
        </Stack>
      }
    />
  ),
  "form-shell": () => <FormShellDemo />,
  queue: () => <QueueDemo />,
  "workbench-panel": () => (
    <Stack gap={3}>
      <WorkbenchPanel
        title="学生画像"
        subtitle="最近 30 天"
        tone="brand"
        collapsible
        toolbar={
          <>
            <Badge tone="info">自动刷新</Badge>
            <Button size="sm" variant="ghost">
              ↻
            </Button>
          </>
        }
        footer={
          <Button size="sm" variant="outline">
            导出
          </Button>
        }
        dense
      >
        在这里调整学生标签与备注。
      </WorkbenchPanel>
      <WorkbenchPanel title="待办" subtitle="3 项" tone="warning" collapsible defaultOpen={false}>
        折叠时只保留标题栏。
      </WorkbenchPanel>
    </Stack>
  ),
  section: () => (
    <Section
      eyebrow="概览"
      title="本周教学概况"
      description="按班级汇总的本周数据"
      actions={
        <Button size="sm" variant="outline">
          导出
        </Button>
      }
    >
      <ReadoutStrip
        items={[
          { label: "课时", value: "86", unit: "节" },
          { label: "作业提交率", value: "88", unit: "%", tone: "success" },
        ]}
      />
    </Section>
  ),
};

function PaginationDemo() {
  const [page, setPage] = React.useState(3);
  return (
    <Stack gap={3}>
      <Pagination page={page} pageCount={12} onPageChange={setPage} showInfo />
      <Pagination page={1} pageCount={5} size="sm" onPageChange={() => undefined} />
    </Stack>
  );
}

// keep ToastTrigger referenced for consumers that prefer their own trigger
export { ToastTrigger };
export default extraDemos;

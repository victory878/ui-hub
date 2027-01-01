import * as React from "react";
import {
  Button, IconButton, Input, Textarea, Select, Field, Badge, Tag, StatusBadge,
  Surface, Card, Stack, Row, Divider, Spinner, Skeleton, Alert, EmptyState,
  Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@ui-hub/ui";
import { PageHeader, FilterBar, FilterItem, Toolbar, DataTable, BulkBar } from "@ui-hub/patterns";

const gap: React.CSSProperties = { gap: 10 };

function TagDemo() {
  const [tags, setTags] = React.useState(["数学", "七年级", "讲义"]);
  return (
    <div style={{ display: "flex", ...gap }}>
      {tags.map((t) => (
        <Tag key={t} onRemove={() => setTags((x) => x.filter((i) => i !== t))}>{t}</Tag>
      ))}
      <Tag>不可移除</Tag>
    </div>
  );
}

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">打开对话框</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>确认删除</DialogTitle>
        <DialogDescription>删除后不可恢复，这条提示只是演示。</DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button tone="danger" variant="solid">删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const rows = [
  { id: "S001", name: "张同学", cls: "七年级 3 班", state: "在读" },
  { id: "S002", name: "李同学", cls: "七年级 5 班", state: "在读" },
  { id: "S003", name: "王同学", cls: "八年级 1 班", state: "休学" },
];

const demos: Record<string, () => React.ReactNode> = {
  button: () => (
    <Stack gap={3}>
      <div style={{ display: "flex", ...gap }}>
        {(["solid", "soft", "outline", "ghost", "link"] as const).map((v) => (
          <Button key={v} variant={v}>{v}</Button>
        ))}
      </div>
      <div style={{ display: "flex", ...gap }}>
        {(["sm", "md", "lg"] as const).map((s) => (
          <Button key={s} size={s}>size {s}</Button>
        ))}
        <Button loading>提交中</Button>
        <Button disabled>禁用</Button>
        <Button tone="danger">危险</Button>
      </div>
    </Stack>
  ),
  "icon-button": () => (
    <div style={{ display: "flex", ...gap }}>
      <IconButton label="添加">＋</IconButton>
      <IconButton label="刷新" variant="outline">↻</IconButton>
      <IconButton label="删除" tone="danger" variant="soft">×</IconButton>
    </div>
  ),
  input: () => (
    <Stack gap={3}>
      <Input placeholder="请输入学生姓名" />
      <Input defaultValue="已经填好的值" />
      <Input placeholder="错误状态" aria-invalid="true" />
      <Input placeholder="禁用" disabled />
    </Stack>
  ),
  textarea: () => <Textarea placeholder="写点备注…" defaultValue="第一行\n第二行" />,
  select: () => (
    <Select
      defaultValue="7"
      options={[
        { value: "7", label: "七年级" },
        { value: "8", label: "八年级" },
        { value: "9", label: "九年级" },
      ]}
    />
  ),
  field: () => (
    <Stack gap={4} style={{ maxWidth: 360 }}>
      <Field label="姓名" htmlFor="f-name" hint="会显示在成绩单上">
        <Input id="f-name" placeholder="请输入" />
      </Field>
      <Field label="手机号" htmlFor="f-phone" required error="格式不对">
        <Input id="f-phone" aria-invalid="true" placeholder="11 位" />
      </Field>
    </Stack>
  ),
  badge: () => (
    <div style={{ display: "flex", ...gap }}>
      {(["neutral", "brand", "success", "warning", "danger", "info"] as const).map((t) => (
        <Badge key={t} tone={t}>{t}</Badge>
      ))}
    </div>
  ),
  tag: () => <TagDemo />,
  "status-badge": () => (
    <div style={{ display: "flex", ...gap }}>
      {(["neutral", "success", "warning", "danger", "info", "brand"] as const).map((t) => (
        <StatusBadge key={t} tone={t}>{t}</StatusBadge>
      ))}
    </div>
  ),
  surface: () => (
    <div style={{ display: "flex", ...gap, flexWrap: "wrap" }}>
      {(["default", "flush", "sunken"] as const).map((v) => (
        <Surface key={v} variant={v} style={{ padding: 16, minWidth: 140 }}>{v}</Surface>
      ))}
    </div>
  ),
  card: () => (
    <div style={{ display: "flex", ...gap, flexWrap: "wrap" }}>
      <Card style={{ minWidth: 200 }}>padding md（默认）</Card>
      <Card padding="lg" style={{ minWidth: 200 }}>padding lg</Card>
    </div>
  ),
  stack: () => (
    <Stack gap={2}>
      <Card>第一块</Card>
      <Card>第二块</Card>
    </Stack>
  ),
  row: () => (
    <Row gap={3}>
      <Button variant="outline">取消</Button>
      <Button>保存</Button>
    </Row>
  ),
  divider: () => (
    <div style={{ width: 260 }}>
      <div>上面</div>
      <Divider style={{ margin: "10px 0" }} />
      <div>下面</div>
    </div>
  ),
  spinner: () => (
    <div style={{ display: "flex", ...gap, alignItems: "center" }}>
      <Spinner size={14} /><Spinner size={20} /><Spinner size={28} />
    </div>
  ),
  skeleton: () => (
    <Stack gap={2} style={{ width: 320 }}>
      <Skeleton width={160} height={18} />
      <Skeleton height={12} />
      <Skeleton width="70%" height={12} />
    </Stack>
  ),
  alert: () => (
    <Stack gap={2}>
      {(["info", "success", "warning", "danger"] as const).map((t) => (
        <Alert key={t} tone={t} title={t}>这是一条 {t} 提示。</Alert>
      ))}
    </Stack>
  ),
  "empty-state": () => (
    <EmptyState
      title="还没有学生"
      description="先添加学生，或者把班级导入进来。"
      action={<Button size="sm">添加学生</Button>}
    />
  ),
  dialog: () => <DialogDemo />,
  "page-header": () => (
    <PageHeader
      eyebrow={<Badge tone="brand">试点</Badge>}
      title="学生管理"
      description="查看、筛选和维护学生档案。本页是 ui-hub PageHeader 的演示。"
      actions={
        <Row gap={2}>
          <Button variant="outline" size="sm">导出</Button>
          <Button size="sm">添加学生</Button>
        </Row>
      }
    />
  ),
  "filter-bar": () => (
    <FilterBar onReset={() => undefined} onSearch={() => undefined}>
      <FilterItem label="姓名"><Input placeholder="模糊搜索" /></FilterItem>
      <FilterItem label="年级">
        <Select options={[{ value: "", label: "全部" }, { value: "7", label: "七年级" }, { value: "8", label: "八年级" }]} />
      </FilterItem>
      <FilterItem label="状态">
        <Select options={[{ value: "", label: "全部" }, { value: "on", label: "在读" }, { value: "off", label: "休学" }]} />
      </FilterItem>
    </FilterBar>
  ),
  toolbar: () => (
    <Toolbar
      left={<><Button size="sm">添加学生</Button><Button size="sm" variant="outline">导入</Button></>}
      right={<Button size="sm" variant="ghost">刷新</Button>}
    />
  ),
  "bulk-bar": () => (
    <BulkBar count={3} actions={<><Button size="sm" variant="outline">导出</Button><Button size="sm" tone="danger">删除</Button></>} />
  ),
  "data-table": () => (
    <DataTable
      rowKey="id"
      rows={rows}
      columns={[
        { key: "id", title: "学号", width: 90 },
        { key: "name", title: "姓名" },
        { key: "cls", title: "班级" },
        {
          key: "state",
          title: "状态",
          render: (r) => <StatusBadge tone={r.state === "在读" ? "success" : "warning"}>{r.state}</StatusBadge>,
        },
      ]}
    />
  ),
};

import extraDemos from "./demos-extra";
import glassDemos from "./demos-glass";

const allDemos: Record<string, () => React.ReactNode> = { ...demos, ...extraDemos, ...glassDemos };

export default allDemos;
export { rows as demoRows };

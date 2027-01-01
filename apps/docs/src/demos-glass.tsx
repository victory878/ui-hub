import * as React from "react";
import {
  Button,
  ButtonGroup,
  IconButton,
  Card,
  Checkbox,
  Field,
  Input,
  Search,
  Select,
  Switch,
  Slider,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Popover,
  DropdownMenu,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  GlassTabBar,
  GlassSlideToConfirm,
  GlassActionButton,
  Badge,
  Stack,
  Row,
  useToast,
} from "@ui-hub/ui";

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass-demo-stage" data-glass-stage="">
      {children}
    </div>
  );
}

function ButtonGlassDemo() {
  return (
    <Stage>
      <Row gap={8} style={{ flexWrap: "wrap" }}>
        <Button material="glass">玻璃按钮</Button>
        <Button material="glass" tone="brand">
          主操作
        </Button>
        <Button material="glass" variant="soft">
          柔光
        </Button>
        <Button material="glass" variant="outline">
          描边
        </Button>
        <Button material="glass" tone="danger">
          删除
        </Button>
        <Button material="glass" loading>
          处理中
        </Button>
        <IconButton material="glass" label="设置">
          ⚙
        </IconButton>
      </Row>
      <Row gap={10} style={{ flexWrap: "wrap" }}>
        <ButtonGroup material="glass" aria-label="视图切换">
          <Button size="sm" variant="soft">
            日视图
          </Button>
          <Button size="sm" variant="ghost">
            周视图
          </Button>
          <Button size="sm" variant="ghost">
            月视图
          </Button>
        </ButtonGroup>
        <ButtonGroup material="glass" orientation="vertical" aria-label="排序">
          <Button size="sm" variant="ghost">
            按时间
          </Button>
          <Button size="sm" variant="ghost">
            按姓名
          </Button>
        </ButtonGroup>
      </Row>
    </Stage>
  );
}

function InputGlassDemo() {
  const [q, setQ] = React.useState("张同学");
  return (
    <Stage>
      <Stack gap={3} style={{ maxWidth: 320, width: "100%" }}>
        <Field label="检索学员" hint="无 WebGL2 时自动退回 CSS 毛玻璃，不报错">
          <Input material="glass" placeholder="输入姓名 / 学号" defaultValue="七年级 3 班" />
        </Field>
        <Field label="搜索（Search 承载在 Input 体系上）">
          <Search material="glass" value={q} onChange={(e) => setQ(e.target.value)} placeholder="姓名 / 学号 / 班级" />
        </Field>
      </Stack>
    </Stage>
  );
}

function CheckboxGlassDemo() {
  const [checked, setChecked] = React.useState(true);
  return (
    <Stage>
      <Stack gap={3}>
        <Checkbox material="glass" label="推送课堂提醒" checked={checked} onCheckedChange={setChecked} />
        <Checkbox material="glass" label="同时抄送家长" defaultChecked />
        <Checkbox material="glass" label="部分选中（indeterminate）" indeterminate />
        <Checkbox material="glass" label="禁用态" disabled />
      </Stack>
    </Stage>
  );
}

function SelectGlassDemo() {
  return (
    <Stage>
      <div style={{ maxWidth: 320, width: "100%" }}>
        <Field label="所属班级">
          <Select
            material="glass"
            defaultValue="g7c3"
            options={[
              { value: "g7c3", label: "七年级 3 班" },
              { value: "g7c5", label: "七年级 5 班" },
              { value: "g8c1", label: "八年级 1 班" },
            ]}
          />
        </Field>
      </div>
    </Stage>
  );
}

function ToastGlassDemo() {
  const { toast } = useToast();
  return (
    <Stage>
      <Row gap={8} style={{ flexWrap: "wrap" }}>
        <Button
          material="glass"
          onClick={() =>
            toast({ message: "已保存", description: "学生档案已更新", tone: "success", material: "glass" })
          }
        >
          保存成功提示
        </Button>
        <Button
          material="glass"
          tone="brand"
          onClick={() =>
            toast({ message: "已同步到课表", description: "本周 3 节课时已生效", tone: "info", material: "glass" })
          }
        >
          同步提示
        </Button>
        <Button
          material="glass"
          tone="danger"
          onClick={() =>
            toast({ message: "同步失败", tone: "danger", material: "glass", action: { label: "重试", onClick: () => undefined } })
          }
        >
          失败提示
        </Button>
      </Row>
    </Stage>
  );
}

function DropdownGlassDemo() {
  const [selected, setSelected] = React.useState<string | null>("assign");
  const [showArchived, setShowArchived] = React.useState(false);
  return (
    <Stage>
      <Row gap={10} style={{ flexWrap: "wrap", alignItems: "center" }}>
        <DropdownMenu
          material="glass"
          ariaLabel="学员操作"
          trigger={<Button material="glass">学员操作 ▾</Button>}
          onSelect={(id) => setSelected(id)}
          items={[
            { id: "assign", label: "分配班级", icon: "▤", shortcut: "⌘1" },
            { id: "plan", label: "生成讲义", icon: "✎", shortcut: "⌘2" },
            { id: "archive", label: "移到归档", icon: "▣", separatorBefore: true, danger: true },
          ]}
        />
        <DropdownMenu
          material="glass"
          ariaLabel="筛选"
          align="end"
          closeOnSelect={false}
          trigger={<Button material="glass" variant="outline">筛选 ▾</Button>}
          items={[
            { id: "archived", label: "显示已归档", checked: showArchived },
            { id: "active", label: "仅在读", checked: !showArchived },
          ]}
          onSelect={(id) => setShowArchived(id === "archived")}
        />
        <span style={{ color: "var(--uh-fg-muted)", fontSize: "var(--uh-text-xs)" }}>
          最近选择：{selected ?? "—"}；归档：{showArchived ? "显示" : "隐藏"}
        </span>
      </Row>
    </Stage>
  );
}

function SwitchGlassDemo() {
  const [on, setOn] = React.useState(true);
  return (
    <Stage>
      <Stack gap={3}>
        <Switch material="glass" label={on ? "已开启即时提醒" : "即时提醒已关闭"} checked={on} onCheckedChange={setOn} />
        <Switch material="glass" label="关闭态" />
      </Stack>
    </Stage>
  );
}

function SliderGlassDemo() {
  const [v, setV] = React.useState(72);
  return (
    <Stage>
      <div style={{ maxWidth: 360, width: "100%" }}>
        <Field label="课堂节奏（速度）">
          <Slider material="glass" value={v} onValueChange={setV} min={0} max={100} step={1} showValue />
        </Field>
      </div>
    </Stage>
  );
}

function TabsGlassDemo() {
  const [tab, setTab] = React.useState("board");
  return (
    <Stage>
      <Tabs material="glass" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="board">看板</TabsTrigger>
          <TabsTrigger value="students">学员</TabsTrigger>
          <TabsTrigger value="plans">讲义</TabsTrigger>
        </TabsList>
        <TabsContent value="board">
          <p style={{ margin: "10px 0 0" }}>当前标签：{tab}（玻璃胶囊在横向时启用折射层）。</p>
        </TabsContent>
        <TabsContent value="students">
          <p style={{ margin: "10px 0 0" }}>学员列表。</p>
        </TabsContent>
        <TabsContent value="plans">
          <p style={{ margin: "10px 0 0" }}>讲义列表。</p>
        </TabsContent>
      </Tabs>
    </Stage>
  );
}

function PopoverGlassDemo() {
  return (
    <Stage>
      <Popover
        material="glass"
        title="筛选项"
        trigger={<Button material="glass">打开玻璃浮层</Button>}
      >
        <Stack gap={2}>
          <span>· 按班级筛选</span>
          <span>· 按学习状态筛选</span>
          <span>· 按最近活跃时间筛选</span>
        </Stack>
      </Popover>
    </Stage>
  );
}

function CardGlassDemo() {
  return (
    <Stage>
      <div style={{ maxWidth: 300, width: "100%" }}>
        <Card material="glass" padding="lg">
          <Stack gap={2}>
            <strong>玻璃卡片</strong>
            <span style={{ color: "var(--uh-fg-muted)", fontSize: "var(--uh-text-sm)" }}>
              Card 传 material="glass" 即获得 tint / frost / edge / highlight 四层玻璃表面。
            </span>
          </Stack>
        </Card>
      </div>
    </Stage>
  );
}

function DialogGlassDemo() {
  return (
    <Stage>
      <Dialog>
        <DialogTrigger asChild>
          <Button material="glass">打开玻璃对话框</Button>
        </DialogTrigger>
        <DialogContent material="glass">
          <DialogTitle>发布本次讲义？</DialogTitle>
          <DialogDescription>玻璃材质只改表面层，对话框的焦点管理、Esc 关闭与无障碍语义保持不变。</DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button tone="brand">发布</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Stage>
  );
}

function GlassTabBarDemo() {
  const [value, setValue] = React.useState("home");
  return (
    <Stage>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <GlassTabBar
          value={value}
          onValueChange={setValue}
          items={[
            { id: "home", label: "首页", icon: "⌂" },
            { id: "board", label: "看板", icon: "▦", badge: 3 },
            { id: "students", label: "学员", icon: "◍" },
            { id: "me", label: "我的", icon: "◉" },
          ]}
        />
        <p style={{ margin: "10px 0 0", color: "var(--uh-fg-muted)", fontSize: "var(--uh-text-xs)" }}>
          当前：{value}
        </p>
      </div>
    </Stage>
  );
}

function GlassSlideDemo() {
  const [note, setNote] = React.useState("尚未确认");
  return (
    <Stage>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <GlassSlideToConfirm
          label="向右滑动确认"
          confirmedLabel="已确认"
          loadingLabel="处理中…"
          onConfirm={() => {
            setNote("正在处理…");
            return new Promise<void>((resolve) => {
              setTimeout(() => {
                setNote("确认成功");
                resolve();
              }, 700);
            });
          }}
          onReset={() => setNote("已复位")}
        />
        <p style={{ margin: "10px 0 0", color: "var(--uh-fg-muted)", fontSize: "var(--uh-text-xs)" }}>{note}</p>
      </div>
    </Stage>
  );
}

function GlassActionDemo() {
  return (
    <Stage>
      <Row gap={10} style={{ flexWrap: "wrap" }}>
        <GlassActionButton label="新建" icon="＋" tone="brand" />
        <GlassActionButton label="新建讲义" icon="＋" tone="brand" extended />
        <GlassActionButton label="删除" icon="✕" tone="danger" />
        <GlassActionButton label="小号" icon="✦" size="sm" extended />
        <GlassActionButton label="加载中" icon="＋" loading extended />
      </Row>
    </Stage>
  );
}

const glassDemos: Record<string, () => React.ReactNode> = {
  button: ButtonGlassDemo,
  input: InputGlassDemo,
  checkbox: CheckboxGlassDemo,
  select: SelectGlassDemo,
  toast: ToastGlassDemo,
  "dropdown-menu": DropdownGlassDemo,
  switch: SwitchGlassDemo,
  slider: SliderGlassDemo,
  tabs: TabsGlassDemo,
  popover: PopoverGlassDemo,
  card: CardGlassDemo,
  dialog: DialogGlassDemo,
  "glass-tab-bar": GlassTabBarDemo,
  "glass-slide-to-confirm": GlassSlideDemo,
  "glass-action-button": GlassActionDemo,
};

export default glassDemos;
export { Stage as GlassDemoStage };

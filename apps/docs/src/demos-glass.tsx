import * as React from "react";
import {
  Button,
  IconButton,
  Card,
  Field,
  Input,
  Switch,
  Slider,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Popover,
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
    </Stage>
  );
}

function InputGlassDemo() {
  return (
    <Stage>
      <div style={{ maxWidth: 320, width: "100%" }}>
        <Field label="检索学员" hint="无 WebGL2 时自动退回 CSS 毛玻璃，不报错">
          <Input material="glass" placeholder="输入姓名 / 学号" defaultValue="七年级 3 班" />
        </Field>
      </div>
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

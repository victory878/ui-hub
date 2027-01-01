import "./ui.css";
import "./ui-ext.css";
import "@ui-hub/core/glass.css";
import "./ui-glass.css";

export { Button, IconButton, ButtonGroup } from "./components/Button";
export type {
  ButtonProps,
  IconButtonProps,
  ButtonGroupProps,
  ButtonVariant,
  ButtonSize,
  ButtonTone,
} from "./components/Button";
export { Input, Textarea, Select, Field, Search } from "./components/Input";
export type { InputProps, SelectProps, FieldProps, SearchProps } from "./components/Input";
export { Badge, Tag, StatusBadge } from "./components/Badge";
export type { BadgeProps, TagProps, StatusBadgeProps, Tone } from "./components/Badge";
export { Surface, Card, Stack, Row, Divider } from "./components/Layout";
export type { SurfaceProps, CardProps, StackProps } from "./components/Layout";
export { Spinner, Skeleton, Alert, EmptyState } from "./components/Feedback";
export type { AlertProps, EmptyStateProps } from "./components/Feedback";
export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogTitle,
  DialogDescription,
  DialogContent,
  DialogFooter,
} from "./components/Dialog";

/* form controls */
export { Checkbox, Switch, RadioGroup, Radio, Segmented, Slider, Progress } from "./components/FormControl";
export type {
  CheckboxProps,
  SwitchProps,
  RadioGroupProps,
  RadioProps,
  SegmentedProps,
  SegmentedOption,
  SliderProps,
  ProgressProps,
  ControlSize,
  ProgressTone,
} from "./components/FormControl";

/* avatar */
export { Avatar, AvatarGroup } from "./components/Avatar";
export type { AvatarProps, AvatarGroupProps, AvatarSize, AvatarStatus } from "./components/Avatar";

/* overlays */
export { Tooltip, Popover, Drawer, usePresence } from "./components/Overlay";
export type { TooltipProps, PopoverProps, PopoverSide, DrawerProps } from "./components/Overlay";

/* toast */
export { ToastProvider, Toaster, useToast } from "./components/Toast";
export type { ToastInput, ToastItem, ToastTone, ToastPosition, ToasterProps, ToastProviderProps } from "./components/Toast";

/* command */
export { Command } from "./components/Command";
export type { CommandProps, CommandItem } from "./components/Command";

/* data display */
export { Grid, Pagination, Tree, Timeline, SourceBadge } from "./components/Data";
export type {
  GridProps,
  PaginationProps,
  TreeNode,
  TreeProps,
  TimelineItem,
  TimelineProps,
  SourceBadgeProps,
  SourceKind,
} from "./components/Data";

/* navigation */
export { Tabs, TabsList, TabsTrigger, TabsContent, Breadcrumb } from "./components/Nav";
export type {
  TabsProps,
  TabsListProps,
  TabsTriggerProps,
  TabsContentProps,
  BreadcrumbItem,
  BreadcrumbProps,
} from "./components/Nav";

/* dropdown menu（Phase C 新增） */
export { DropdownMenu } from "./components/DropdownMenu";
export type { DropdownMenuProps, DropdownMenuItem } from "./components/DropdownMenu";

/* liquid glass（第一梯队材质变体见各组件 material 属性；以下为 Phase B 独立组件） */
export { GlassTabBar } from "./components/GlassTabBar";
export type { GlassTabBarItem, GlassTabBarProps } from "./components/GlassTabBar";
export { GlassSlideToConfirm } from "./components/GlassSlideToConfirm";
export type { GlassSlideToConfirmProps } from "./components/GlassSlideToConfirm";
export { GlassActionButton } from "./components/GlassActionButton";
export type { GlassActionButtonProps } from "./components/GlassActionButton";
export { useGlassMaterial, composeRefs } from "./components/glass-material";
export type { GlassMaterialProp, GlassMaterialOptions, GlassMaterialState } from "./components/glass-material";

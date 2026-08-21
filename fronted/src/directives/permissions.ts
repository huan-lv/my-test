// import type { Directive, DirectiveBinding } from "vue";

// //检查是否有权限
// const checkPermission = (value: string | string[]): boolean => {
//   const getP = localStorage.getItem("my-test-auth") || "[]";
//   // console.log(getP,'getP')
//   const { permissions } = JSON.parse(getP);
//   //遍历查看权限
//   if (Array.isArray(value)) {
//     //只要有一个元素不满足条件，立即返回 false；只有所有元素都满足，才返回 true
//     return value.every((item) => permissions.includes(item));
//   }
//   return permissions.includes(value);
// };

// //此处进行全局的定义
// export const permissionDirective: Directive = {
//   //mounted 是自定义指令的生命周期钩子之一，在绑定元素的父组件被挂载后调用。
//   //在mounted中可以安全地移除元素,这是元素已经插入到DOM中
//   mounted(el: HTMLElement, binding: DirectiveBinding) {
//     const { value } = binding;
//     if (!value) {
//       throw new Error("需要写入权限");
//     }
//     if (!checkPermission(value)) {
//       el.style.visibility = "hidden";
//     }
//   },
// };

// // 使用示例：
// // <button v-permission="'edit'">编辑按钮</button>
// // 解析过程：
// // 1. Vue 解析模板，发现 v-permission 指令
// // 2. 创建按钮元素并插入到 DOM
// // 3. 调用 mounted 钩子函数
// // 4. 检查 'edit' 权限
// // 5. 如果没有权限，从父节点移除按钮
import {
  watch,
  type Directive,
  type DirectiveBinding,
  type WatchStopHandle,
} from "vue";
import { useAuthStore } from "@/store";

type PermissionValue = string | string[];

interface PermissionElement extends HTMLElement {
  __permissionStop?: WatchStopHandle;
}
//将权限转为数组类型
const normalizePermissions = (
  value: PermissionValue,
): string[] => {
  return Array.isArray(value) ? value : [value];
};
//是否拥有所有需要的权限
const hasAllPermissions = (
  hasPermissions: string[],
  needPermissions: string[],
): boolean => {
  return needPermissions.every((permission) =>
    hasPermissions.includes(permission)
  );
};
//判断权限是否满足该数据的可视
const syncElementVisibility = (
  el: PermissionElement,
  value: PermissionValue,
) => {
  const authStore = useAuthStore();
  const requiredPermissions = normalizePermissions(value);
  //
  const allowed = hasAllPermissions(
    authStore.permissions,
    requiredPermissions,
  );

  el.style.display = allowed ? "" : "none";
};
//三个生命周期下的操作
export const permissionDirective: Directive<
  HTMLElement,
  PermissionValue
> = {
  //挂载
  mounted(el, binding: DirectiveBinding<PermissionValue>) {
    const target = el as PermissionElement;
    const authStore = useAuthStore();
    //开始权限为空 直接不显示
    syncElementVisibility(target, binding.value);
    //监听
    // 刷新页面后重新恢复登录态”“刷新 Token 后重新加载权限
    target.__permissionStop = watch(
      () => authStore.permissions,
      () => syncElementVisibility(target, binding.value),
    );
  },
  //权限值变化时执行
  updated(el, binding: DirectiveBinding<PermissionValue>) {
    syncElementVisibility(
      el as PermissionElement,
      binding.value,
    );
  },
  //销毁时取消监听
  unmounted(el) {
    const target = el as PermissionElement;
    target.__permissionStop?.();
  },
};
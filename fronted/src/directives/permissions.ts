import type { Directive, DirectiveBinding } from "vue";

//检查是否有权限
const checkPermission = (value: string | string[]): boolean => {
  const getP = localStorage.getItem("my-test-auth") || "[]";
  // console.log(getP,'getP')
  const { permissions } = JSON.parse(getP);
  //遍历查看权限
  if (Array.isArray(value)) {
    //只要有一个元素不满足条件，立即返回 false；只有所有元素都满足，才返回 true
    return value.every((item) => permissions.includes(item));
  }
  return permissions.includes(value);
};

//此处进行全局的定义
export const permissionDirective: Directive = {
  //mounted 是自定义指令的生命周期钩子之一，在绑定元素的父组件被挂载后调用。
  //在mounted中可以安全地移除元素,这是元素已经插入到DOM中
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const { value } = binding;
    if (!value) {
      throw new Error("需要写入权限");
    }
    if (!checkPermission(value)) {
      el.style.visibility = "hidden";
    }
  },
};

// 使用示例：
// <button v-permission="'edit'">编辑按钮</button>
// 解析过程：
// 1. Vue 解析模板，发现 v-permission 指令
// 2. 创建按钮元素并插入到 DOM
// 3. 调用 mounted 钩子函数
// 4. 检查 'edit' 权限
// 5. 如果没有权限，从父节点移除按钮

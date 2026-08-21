<template>
  <!-- {{$t('login.title') }} -->
  <div class="login-contain">
    <el-form ref="ruleFormRef" style="max-width: 600px" :model="ruleForm" status-icon :rules="rules" label-width="auto"
      class="demo-ruleForm">
      <el-form-item :label="$t('login.user')" prop="username">
        <el-input v-model="ruleForm.username" type="username" autocomplete="off" @keydown.enter.prevent="enterSub" />
      </el-form-item>
      <el-form-item :label="$t('login.password')" prop="password">
        <el-input v-model="ruleForm.password" type="password" autocomplete="off" @keydown.enter.prevent="enterSub" />
      </el-form-item>
      <el-checkbox v-model="isRemember">remember</el-checkbox>
      <button type="button" @click="openGithubLogin" style="position:relative;left: 150px;">Login by github</button>
      <el-form-item>
        <el-button type="primary" @click="throttleBtn" id="Btn">
          {{ $t("common.login") }}
        </el-button>
        <el-button @click="throttleRest">{{ $t("common.reset") }}</el-button>
      </el-form-item>
    </el-form>
  </div>
  <!-- 语言切换 -->
  <div style="position: absolute; top: 10px; left: 20px; z-index: 999">
    <el-select v-model="value" placeholder="语言" style="width: 240px">
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
  </div>
  <!-- 主题切换 -->
  <div class="setting-page">
    <ThemeSwitcher />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, watch } from "vue";
import { type FormInstance, type FormRules, ElMessage } from "element-plus";
import { useAuthStore } from "../store";
import { useRouterStore } from "../store/router";
import { useRouter, useRoute } from "vue-router";
import { ws } from "../utils/myWebSocket";
import ThemeSwitcher from "../components/ThemeSwitcher.vue";
import { getLang } from "@/api/lang.ts";
import { useI18n } from "vue-i18n";
const { locale, setLocaleMessage } = useI18n();
//控制路由 进行跳转的
const router = useRouter();
//当前页面路由的信息
const route = useRoute();
// 这个得到Ref对象，值就是整个表单 在dom挂载后才有值
const ruleFormRef = ref<FormInstance>();
const authStore = useAuthStore();
const routerStore = useRouterStore();
// 在ts中，若某个变量不需要使用，可用 _ 表示「忽略该变量」
const validateuser = (_rule: any, value: any, callback: any) => {
  if (value === "") {
    callback(new Error("Please input the username"));
  } else {
    callback();
  }
};

const validatePass = (_rule: any, value: any, callback: any) => {
  if (value === "") {
    callback(new Error("Please input the password"));
  } else {
    callback();
  }
};
//enter
const enterSub = () => {
  throttleBtn();
};
//remember
const isRemember = ref(false);

const ruleForm = reactive({
  username: "",
  password: "123456",
});
//验证
const rules = reactive<FormRules<typeof ruleForm>>({
  username: [{ validator: validateuser, trigger: "blur" }],
  password: [{ validator: validatePass, trigger: "blur" }],
});
//
const updateInfo = () => {
  if (authStore.userInfo && authStore.token) {
    ws.connect(String(authStore.userInfo.userId), authStore.token);
  }
  //动态路由
  routerStore.addMenu(router, "init");
};
//
const getErrorMessage = (error: unknown) => {
  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "登录失败，请稍后重试";
};
//登录
const conLogin = async () => {
  try {
    const loginRes = await authStore.login({
      ...ruleForm,
      isRemember: isRemember.value
    });
    if (loginRes.code !== 200) {
      throw new Error(loginRes.message || "登录失败");
    }
    //此处得到当前页面要跳转的地址
    //route.query会得到页面？后携带的参数
    //route.params（路径参数）得到"/asset/12" 中的 { id: "12" }
    const redirect = route.query.redirect;
    updateInfo();
    //.startWith("/")确保当前对象是由/开头 是则返回true 
    router.replace((typeof redirect === "string" && redirect.startsWith("/") ? redirect : "/home"))
  } catch (err) {
    ElMessage.error(getErrorMessage(err))
  }

};

//表单提交
const submitForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.validate((valid) => {
    if (valid) {
      // console.log(ruleForm);
      conLogin();
      // console.log('submit!')
    } else {
      console.log("error submit!");
    }
  });
};
//重置
const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.resetFields();
};
//按钮节流
function throttle(fn: Function, time: number) {
  let timer: any = null;
  return function (this: unknown, ...args: any[]) {
    if (!timer) {
      fn.apply(this, args);
      timer = setTimeout(() => {
        timer = null;
      }, time);
    }
  };
}
//登录
const throttleBtn = throttle(function (this: unknown) {
  submitForm(ruleFormRef.value);
}, 2000);
//重置
const throttleRest = throttle(function () {
  resetForm(ruleFormRef.value);
}, 2000);
//语言
const value = ref(
  localStorage.getItem("lang") ? localStorage.getItem("lang") : "语言",
);
// const getChoose=localStorage.getItem('lang')
watch(
  value,
  async () => {
    // console.log(value.value,'value');
    if (!value.value) return;
    localStorage.setItem("lang", value.value);
    try {
      // 获取新语言的语言包
      const res = await getLang();
      // console.log(res, "res");
      // console.log(value.value, "value");
      // 注册语言包（如果之前已经注册过，会覆盖）
      setLocaleMessage(value.value, res.data);
      // 切换当前语言环境
      locale.value = value.value;
    } catch (error) {
      console.error("加载语言包失败", error);
    }
  },
  { immediate: true },
);
const options = ref([
  { value: "zh-cn", label: "中文" },
  { value: "en", label: "English" },
  { value: "jp", label: "日本語" },
  { value: "ko", label: "한국어" },
]);

//openGithubLogin
const openGithubLogin = () => {
  const width = 500,
    height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  // 关键：window.open 第三个参数控制弹窗尺寸
  window.open(
    "http://localhost:3000/auth/github",
    "github-oauth", // window.name，后端靠这个识别弹窗
    `width=${width},height=${height},left=${left},top=${top}`,
  );
};
window.addEventListener("message", (event) => {
  console.log(event, "event");
  //校验来源
  if (event.origin !== "http://localhost:3000") {
    return;
  }
  // 校验数据格式
  if (event.data?.type === "OAUTH_SUCCESS") {
    console.log("登录成功:", event.data.user);
    // 更新全局用户状态，或刷新页面
    window.location.reload();
  }
  if (event.data?.type === "OAUTH_ERROR") {
    console.error("登录失败:", event.data.error);
    alert("GitHub 登录失败");
  }
});
onMounted(async () => {
  try {
    const res = await authStore.refresh();
    // console.log(res, "res");
    if (res && res.code === 200) {
      updateInfo();
      router.replace("/home");
    }
  } catch (err) {
    // console.log(err, "error");
  }
});
</script>

<style scoped lang="scss">
.login-contain {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--el-bg-color-page);
  transition: background-color 0.3s ease;

  .el-form {
    background-color: var(--card-bg);
    width: 350px;
    border: 1px solid var(--el-border-color);
    box-shadow: var(--el-box-shadow-light);
    border-radius: 8px;
    padding: 5px;
    transition:
      background-color 0.3s ease,
      border-color 0.3s ease;

    :deep(.el-form-item__label) {
      color: var(--el-text-color-regular);
    }

    :deep(.el-form-item__content) {
      justify-content: center;
    }
  }
}

.setting-page {
  position: absolute;
  top: 10px;
  right: 20px;
  z-index: 999;
}
</style>

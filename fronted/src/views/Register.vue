<template>
    <div class="login-contain">
        <el-form ref="ruleFormRef" style="max-width: 600px" :model="ruleForm" status-icon :rules="rules"
            label-width="auto" class="demo-ruleForm">
            <el-form-item label="username" prop="username">
                <el-input v-model="ruleForm.username" type="username" autocomplete="off"
                    @keydown.enter.prevent="enterSub" />
            </el-form-item>
            <el-form-item label="password" prop="password">
                <el-input v-model="ruleForm.password" type="password" autocomplete="off"
                    @keydown.enter.prevent="enterSub" />
            </el-form-item>
            <!-- 提交 -->
            <el-form-item>
                <el-button type="primary" @click="throttleBtn" id="Btn">
                    Submit
                </el-button>
                <el-button @click="throttleRest">Reset</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/store/index";
import { useRouterStore } from "@/store/router";
const Authstore = useAuthStore()
const router = useRouter();
const routerStore = useRouterStore();
// 这个得到Ref对象，值就是整个表单 在dom挂载后才有值
const ruleFormRef = ref<FormInstance>()
// 在ts中，若某个变量不需要使用，可用 _ 表示「忽略该变量」
const validateuser = (_rule: any, value: any, callback: any) => {
    if (value === '') {
        callback(new Error('Please input the username'))
    } else {
        callback()
    }
}
//密码校验
const validatePass = (_rule: any, value: string, callback: any) => {
    if (!value) {
        callback(new Error("请输入密码"));
        return;
    }

    if (value.length < 6) {
        callback(new Error("密码至少需要 6 位"));
        return;
    }

    callback();
};
//enter
const enterSub = () => {
    throttleBtn()
}
const ruleForm = reactive({
    username: '',
    password: ''
})
//统一错误信息
const getErrorMessage = (error: unknown) => {
    if (typeof error === "string") {
        return error;
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return "注册或自动登录失败，请稍后重试";
};
//验证
const rules = reactive<FormRules<typeof ruleForm>>({
    username: [{ validator: validateuser, trigger: 'blur' }],
    password: [{ validator: validatePass, trigger: 'blur' }],
})
//表单提交
const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;

    // 先只做表单校验；不通过时 Element Plus 会显示字段提示
    try {
        await formEl.validate();
    } catch {
        return;
    }

    try {
        // 1. 注册
        const registerRes = await Authstore.register({
            username: ruleForm.username,
            password: ruleForm.password,
        });

        if (registerRes.code !== 201) {
            throw new Error(registerRes.message || "注册失败");
        }

        // 2. 注册成功提示：这是注册接口的 201，不依赖全局 code === 200 的 Toast
        ElMessage.success("注册成功，正在自动登录");

        // 3. 复用已有登录接口，得到 AccessToken、用户信息和权限
        const loginRes = await Authstore.login({
            username: ruleForm.username,
            password: ruleForm.password,
            isRemember: false,
        });

        if (loginRes.code !== 200) {
            throw new Error(loginRes.message || "自动登录失败");
        }
        routerStore.addMenu(router, "init");
        // 5. 动态路由已注册后再跳转首页
        await router.push("/home");
    } catch (error) {
        ElMessage.error(getErrorMessage(error));
    }
};
//重置
const resetForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return
    formEl.resetFields()
}
//按钮节流
function throttle(fn: Function, time: number) {
    let timer: any = null;
    return function (this: unknown, ...args: any[]) {
        if (!timer) {
            fn.apply(this, args)
            timer = setTimeout(() => {

                timer = null
            }, time)
        }
    }
}
//登录
const throttleBtn = throttle(function (this: unknown) {
    // console.log(this,'this1');

    submitForm(ruleFormRef.value)
}, 2000)
//重置
const throttleRest = throttle(function () {
    resetForm(ruleFormRef.value)
}, 2000)
</script>

<style lang="scss" scoped></style>
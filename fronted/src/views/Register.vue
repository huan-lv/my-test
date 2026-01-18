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
import {reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import {useAuthStore} from '@/store/index'
const Authstore=useAuthStore()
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

const validatePass = (_rule: any, value: any, callback: any) => {
    if (value === '') {
        callback(new Error('Please input the password'))
    } else {
        if(value.length<6){
            callback(new Error('Password must be at least 6 characters long'))
        }
        callback()
    }
}
//enter
const enterSub = () => {
    throttleBtn()
}
const ruleForm = reactive({
    username: '',
    password: ''
})
//验证
const rules = reactive<FormRules<typeof ruleForm>>({
    username: [{ validator: validateuser, trigger: 'blur' }],
    password: [{ validator: validatePass, trigger: 'blur' }],
})
//表单提交
const submitForm = (formEl: FormInstance|undefined) => {
    if (!formEl) return
    formEl.validate((valid) => {
        if (valid) {
            // console.log(ruleForm);
            // console.log('submit!')
            Authstore.register(ruleForm)
        } else {
            console.log('error submit!')
        }
    })
}
//重置
const resetForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return
    formEl.resetFields()
}
//按钮节流
function throttle(fn:Function,time:number){
    let timer:any=null;
    return function (this:unknown,...args:any[]){
        if(!timer){
            fn.apply(this,args)
            timer=setTimeout(()=>{
                
                timer=null
            },time)
        }
    }
}
//登录
const throttleBtn=throttle(function(this:unknown){
    // console.log(this,'this1');
    
    submitForm(ruleFormRef.value)
},2000)
//重置
const throttleRest=throttle(function(){
    resetForm(ruleFormRef.value)
},2000)
</script>

<style lang="scss" scoped>

</style>
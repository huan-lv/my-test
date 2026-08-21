<template>
    <div v-loading="loading">
        <div class="header">
            <el-button type="primary" @click="handleType('add')" v-permission="PERMISSION.USER_CREATE">{{
                $t('common.add') }}</el-button>
            <section>
                <!-- 防抖 -->
                <el-input v-model="inputData" style="width: 240px" placeholder="please input"
                    @keyup.enter="debounceBtn" />
                <el-button icon="Search" circle @click="debounceBtn" />
            </section>
        </div>
        <div class="assetTable">
            <el-table :data="tableData" style="width: 100%;padding-right:5px;">
                <el-table-column prop="isOnline" label="Online" v-if="showOnline">
                    <el-radio v-model="mmm" value="">Online</el-radio>
                </el-table-column>
                <el-table-column prop="id" label="id" />
                <el-table-column prop="username" label="Username" />
                <el-table-column label="Status">
                    <template #default="scope">
                        <el-tag type="primary" v-if="scope.row.status === 1">{{ scope.row.status }}</el-tag>
                        <el-tag type="warning" v-else-if="scope.row.status === 2">{{ scope.row.status }}</el-tag>
                        <el-tag type="danger" v-else>{{ scope.row.status }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="role_id" label="roleId" />
                <!-- <el-table-column prop="value" label="Value" /> -->
                <el-table-column label="Operation" class="op">
                    <template #default="scope">
                        <el-button type="success" @click="handleType('edit', scope.row)" style="width: 45px;"
                            v-permission="PERMISSION.USER_UPDATE">{{ $t('common.edit') }}</el-button>
                        <el-button type="danger" @click="handleDelete(scope.row)" style="width: 45px;"
                            v-permission="PERMISSION.USER_DELETE">{{ $t('common.delete') }}</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <!-- 模态框 -->
        <el-drawer v-model="drawerVisible" :modal="true" modal-penetrable direction="btt" resizable size="380"
            @close="resetData">
            <template #header><span>{{ types }}?</span></template>
            <template #default>
                <div style="width: 100%;display: flex;justify-content: center;align-items: center;">
                    <el-form ref="ruleFormRef" style="max-width: 600px;width: 500px;" :model="ruleForm" status-icon
                        :rules="rules" label-width="auto" class="demo-ruleForm">
                        <el-form-item label="username" prop="username">
                            <el-input v-model="ruleForm.username" type="text" autocomplete="off" />
                        </el-form-item>
                        <el-form-item label="password" prop="password">
                            <el-input v-model="ruleForm.password" type="password" autocomplete="new-password"
                                :placeholder="types === 'Edit' ? '留空则不修改密码' : '至少 6 位密码'" />
                        </el-form-item>
                        <el-form-item label="Role" prop="role_id">
                            <el-select v-model="ruleForm.role_id" placeholder="role">
                                <el-option label="1" value="1" />
                                <el-option label="2" value="2" />
                                <el-option label="3" value="3" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="Status" prop="status">
                            <el-select v-model="ruleForm.status" placeholder="status">
                                <el-option label=1 value=1 />
                                <el-option label=2 value=2 />
                                <el-option label=3 value=3 />
                            </el-select>
                        </el-form-item>

                        <el-form-item>
                            <el-button type="primary" @click="submitForm(ruleFormRef)">
                                {{ $t('common.submit') }}
                            </el-button>
                            <el-button @click="resetForm(ruleFormRef)">{{ $t('common.reset') }}</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </template>
        </el-drawer>
        <div class="el-page">
            <el-pagination background layout="prev, pager, next" :total="pageInfo.total"
                @current-change="handlePageChange" :page-size="pageInfo.pageSize" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { PERMISSION } from '@/constants/permissions';
import { getAllUserInfo, deleteUser, addUser, editUser } from '@/api/user';
import type { UserData } from '@/api/user';
import { onMounted, ref, reactive, computed, watch } from 'vue'
import { ElMessageBox } from 'element-plus';
import type { FormInstance } from 'element-plus';
// import { ws } from '@/utils/myWebSocket';
import { useOnline } from '@/hooks/useonline.ts'
const { state } = useOnline()
watch(state, () => {
    console.log(state.value);
}, { immediate: true })
// 在线状态
const mmm = ref(false)
// 是否显示在线状态列
const showOnline = JSON.parse(sessionStorage.getItem('userInfo') || '{}').role === 1;
// console.log(showOnline);
//加载
const loading = ref(true);
//表单数据
const tableData = ref([])
//搜索
const inputData = ref()
//模态框
const drawerVisible = ref(false)
//add/edit
const types = ref()
//绑定模态框
const ruleFormRef = ref()
//validatePass
const validatePass = (
    _rule: any,
    value: string,
    callback: any,
) => {
    if (types.value === "Add" && !value) {
        callback(new Error("请输入密码"));
        return;
    }

    if (value && value.length < 6) {
        callback(new Error("密码至少需要 6 位"));
        return;
    }

    callback();
};
//表单验证规则
const rules = reactive({
    username: [{ required: true, message: 'please input username', trigger: 'blur' }],
    password: [{ required: true, validator: validatePass, trigger: 'blur' }],
    role_id: [{ required: true, message: 'please input role_id', trigger: 'blur' }],
    status: [{ required: true, message: 'please input status', trigger: 'blur' }]
})

//编辑用户时用户id
const userId = ref<any>('')
// 默认表单数据
const defaultFormData: UserData = {
    username: '',
    password: '',
    role_id: 1,
    status: 1
}

// 表单数据 - 使用 defaultFormData 初始化
const ruleForm = ref({ ...defaultFormData })
// 分页
const totalData = ref([])
const pageInfo = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0
})
const nowPages = computed(() => {
    return pageInfo.currentPage * pageInfo.pageSize
})
//获取用户
const getUserData = async () => {
    loading.value = true
    try {
        const res = await getAllUserInfo();
        const { Info } = res.data
        // console.log(Info);

        tableData.value = Info
        totalData.value = Info
        // 计算当前页的起始索引
        const startPage = (pageInfo.currentPage - 1) * pageInfo.pageSize
        tableData.value = totalData.value.slice(startPage, nowPages.value)
        pageInfo.total = totalData.value.length;
    } catch (error) {
        console.log(error);
    } finally {
        setTimeout(() => {
            loading.value = false
        }, 1000);
    }
}
//删除
const handleDelete = (e: any) => {
    ElMessageBox.confirm(
        '确定要删除该用户吗？',
        '警告',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    ).then(async () => {
        // 调用删除API
        await deleteUser(e.id)
        drawerVisible.value = false
        getUserData()
    }).catch((err) => {
        console.log(err);
    });
}
//Edit/Add
function handleType(type: string, item?: any,) {
    // console.log(item, 'item');
    // const 
    if (type === 'edit') {
        drawerVisible.value = true;
        types.value = 'Edit'
        // 数据回显
        //注意：此处深/浅拷贝是必须的 避免ruleForm与item指向同一引用 造成修改表单是表格数据也会变化 造成item数据污染
        //修改密码为*****
        userId.value = item.id
        ruleForm.value = {
            ...item,
            password: "",
        };
    }
    if (type === 'add') {
        drawerVisible.value = true;
        types.value = 'Add'
    }
}
// 清空表单（仅重置表单显示）
const resetForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return
    // console.log('reset form');
    formEl.resetFields();
    ruleForm.value = { ...defaultFormData }
}
//模态框关闭置空数据
const resetData = () => {
    ruleForm.value = JSON.parse(JSON.stringify(defaultFormData))
}
//提交表单
const submitForm = (formEl: FormInstance | undefined) => {
    if (!formEl) return
    formEl.validate(async (valid, _fields) => {
        // console.log(valid, _fields);
        // console.log(formEl,'formEl');
        if (valid) {
            if (types.value === 'Add') {
                await addUser(ruleForm.value)
            } else {
                // 编辑逻辑
                console.log(ruleForm.value, 'ruleForm.value');

                await editUser(userId.value, ruleForm.value)
            }
            drawerVisible.value = false
            getUserData()
        }
    })
}

//分页
function handlePageChange(currentPage: number) {
    pageInfo.currentPage = currentPage;
    getUserData();
}
//search
const handleSearch = () => {
    // console.log(inputData.value,'inputData.value');
    if (inputData.value) {
        tableData.value = totalData.value.filter((item: any) => {
            return item.username.includes(inputData.value)
        })
    } else {
        getUserData()
    }
}
//防抖:实现在输入时实时搜索
const debounce = (fn: Function, time: number) => {
    let timer: any = null;
    return (...args: any) => {
        if (timer) {
            clearTimeout(timer)
        }
        timer = setTimeout(() => {
            fn.apply(this, args)
        }, time)
    }
}
const debounceBtn = debounce(handleSearch, 500);
//实现搜索框输入的实时搜索功能
// 监听输入框变化
watch(inputData, debounceBtn)
// const 

onMounted(() => {
    getUserData()
})
</script>
<!-- console.log -->


<style scoped lang="scss">
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.assetTable {
    // padding: 5px;
    margin-top: 10px;
    overflow-x: hidden;

    // display: flex;
    :deep(.cell) {
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .op {
        display: flex;
        justify-content: center;
        align-items: center;

        :deep(.el-button) {
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transition: box-shadow 0.3s ease
        }

        :deep(.el-button:hover) {
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
        }

        :deep(.el-button:active) {
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
    }
}

.el-page {
    position: absolute;
    right: 0;
}
</style>
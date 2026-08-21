<template>
    <div v-loading="loading">
        <div class="header">
            <el-button type="primary" @click="handleType('add')" v-permission="PERMISSION.ASSET_CREATE">{{
                $t('common.add') }}</el-button>
            <section>
                <el-input v-model="inputData" style="width: 240px" placeholder="please input"
                    @keyup.enter="debounceBtn" />
                <el-button icon="Search" circle @click="debounceBtn" />
            </section>
        </div>
        <div class="assetTable">
            <el-table :data="tableData" style="width: 100%;padding-right:5px">
                <el-table-column prop="owner_username" label="Owner" />
                <el-table-column prop="name" label="Name" />
                <el-table-column prop="category" label="Category" />
                <el-table-column label="Status">
                    <template #default="scope">
                        <el-tag type="primary" v-if="scope.row.status === '1'">
                            正常
                        </el-tag>
                        <el-tag type="warning" v-else-if="scope.row.status === '2'">
                            维修中
                        </el-tag>
                        <el-tag type="danger" v-else-if="scope.row.status === '3'">
                            已报废
                        </el-tag>
                        <el-tag v-else type="info">
                            未知状态
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="description" label="Description" />
                <el-table-column prop="value" label="Value" />
                <el-table-column label="Operation" class="op">
                    <template #default="scope">
                        <el-button type="success" @click="handleType('edit', scope.row)"
                            v-permission="PERMISSION.ASSET_UPDATE" style="width: 45px;">{{
                                $t('common.edit') }}</el-button>
                        <el-button type="danger" @click="handleDelete(scope.row)" v-permission="PERMISSION.ASSET_DELETE"
                            style="width: 45px;">{{
                                $t('common.delete') }}</el-button>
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
                        <el-form-item label="Name" prop="name">
                            <el-input v-model="ruleForm.name" type="text" autocomplete="off" />
                        </el-form-item>
                        <el-form-item label="category" prop="category">
                            <el-select v-model="ruleForm.category" placeholder="category">
                                <el-option label="电子设备" value="电子设备" />
                                <el-option label="摄影器材" value="摄影器材" />
                                <el-option label="办公家具" value="办公家具" />
                                <el-option label="网络设备" value="网络设备" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="Status" prop="status">
                            <el-select v-model="ruleForm.status" placeholder="status">
                                <el-option label="正常" value="1" />
                                <el-option label="维修中" value="2" />
                                <el-option label="已报废" value="3" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="Description" prop="description">
                            <el-input v-model="ruleForm.description" />
                        </el-form-item>
                        <el-form-item label="Value" prop="value">
                            <el-input v-model="ruleForm.value" />
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="submitForm(ruleFormRef)">
                                {{ $t('common.add') }}
                            </el-button>
                            <el-button @click="resetForm(ruleFormRef)">{{ $t('common.reset') }}</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </template>
        </el-drawer>
        <div class="el-page">
            <el-pagination background layout="prev, pager, next" :current-page="pageInfo.page" :total="pageInfo.total"
                @current-change="handlePageChange" :page-size="pageInfo.pageSize" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { PERMISSION } from '@/constants/permissions';
import { onMounted, ref, watch, computed } from 'vue';
import { storeToRefs } from 'pinia'
// import type { FormInstance } from 'element-plus'
import { useAssetStore } from '../../store/asset'
const ruleFormRef = ref()
// 搜索输入
const inputData = ref("");
const assetStore = useAssetStore()
const drawerVisible = storeToRefs(assetStore).drawerVisible
//
const { tableData } = storeToRefs(assetStore)
const pageInfo = computed(() => assetStore.pageInfo)
const loading = computed(() => assetStore.loading)
const types = computed(() => assetStore.types)
const ruleForm = computed(() => assetStore.ruleForm)
const rules = computed(() => assetStore.rules)
// 从 store 中解构数据和方法 对于数据会丢失响应式 所以采用 computed 包裹
const {
    getAssetData,
    submitForm,
    handleType,
    resetForm,
    resetData,
    handleDelete,
    handlePageChange,
    searchAsset
} = assetStore
// 搜索资产
async function handleSearch() {
    await searchAsset(inputData.value)
}

// 防抖
function debounce(fn: Function, time: number) {
    let timer: any = null;
    return (...args: any) => {
        if (timer) {
            clearTimeout(timer);
        }
        timer = setTimeout(() => {
            fn(...args);
        }, time);
    };
}

const debounceBtn = debounce(handleSearch, 500);
// // 监听输入框变化
watch(inputData, debounceBtn)
onMounted(() => {
    getAssetData()
})
</script>

<style scoped lang="scss">
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.assetTable {
    margin-top: 10px;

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
            transition: box-shadow 0.3s ease;
            margin: 0 4px;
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
    margin-top: 20px;
    padding-bottom: 20px;
}

.drawer-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

:deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
    align-items: center;
}

:deep(.el-drawer__body) {
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
import { defineStore } from "pinia";
import { ref, reactive, computed } from "vue";
import { getAssetList, addAsset, editAsset, deleteAsset, getAssetInfo } from "../api/asset";
import { ElMessage, ElMessageBox } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";

export const useAssetStore = defineStore("asset", () => {
  // 所有资产数据
  const totalData = ref<any[]>([]);
  // 当前页的表格数据
  const tableData = ref<any[]>([]);
  // 加载状态
  const loading = ref(true);
  // 抽屉可见性（模态框）
  const drawerVisible = ref(false);
  // 新增/编辑类型
  const types = ref("");
  // 表单引用
  const ruleFormRef = ref<FormInstance>();

  // 分页信息
  const pageInfo = reactive({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const keyword = ref("")
  // 资产总数（用于仪表盘显示）
  const assetTotal = computed(() => totalData.value.length);
  // 正常资产数量
  const assetNormal = computed(() =>
    totalData.value.filter((item) => item.status === '1').length
  );
  // 维修中资产数量
  const assetRepairing = computed(() =>
    totalData.value.filter((item) => item.status === '2').length
  );
  // 已报废资产数量
  const assetScraped = computed(() =>
    totalData.value.filter((item) => item.status === '3').length
  );

  // 默认表单数据
  const defaultFormData = {
    name: "",
    category: "",
    status: "",
    description: "",
    value: "",
  };

  // 表单数据
  const ruleForm = ref({ ...defaultFormData });

  // 验证规则
  const validateV = (_rule: any, value: any, cb: any) => {
    if (value === "") {
      cb(new Error("Please input the value"));
    } else {
      if (Number(value)) {
        cb();
      } else {
        cb(new Error("Please input the value with number"));
      }
    }
  };

  const rules = reactive<FormRules<typeof ruleForm>>({
    name: [{ required: true, message: "please input name", trigger: "blur" }],
    category: [
      { required: true, message: "please input category", trigger: "change" },
    ],
    status: [
      { required: true, message: "please input status", trigger: "change" },
    ],
    description: [
      { required: true, message: "please input description", trigger: "blur" },
    ],
    value: [{ validator: validateV, trigger: "blur" }],
  });
  //首屏资产的展示数据
  async function getBannerAssetData() {
    try {
      const res: any = await getAssetInfo();
      console.log(res)
      if (res.code !== 200) {
        throw new Error(res.message || "获取资产概览失败");
      }

      totalData.value = res.data.asset || [];
    } catch (error) {
      totalData.value = [];
    }
  }
  // 资产发生新增、编辑、删除后，同时刷新列表页和首屏概览
  async function refreshAssetData() {
    // 并行调用
    await Promise.all([
      getAssetData(),
      getBannerAssetData(),
    ]);
  }
  // 获取资产数据
  async function getAssetData() {
    loading.value = true;
    try {
      //得到资产信息(根据role后端自行判断)
      const res: any = await getAssetList({ page: pageInfo.page, pageSize: pageInfo.pageSize, keyword: keyword.value });
      console.log(res, 'res')
      if (res.code !== 200) {
        throw new Error(res.message || "获取资产失败");
      }
      tableData.value = res.data.list || [];
      pageInfo.total = Number(res.data.pagination?.total || 0);
    } catch (error: any) {
      tableData.value = [];
      pageInfo.total = 0;
    } finally {
      loading.value = false;
    }
  }
  //搜索
  async function searchAsset(newKeyword: string) {
    keyword.value = newKeyword;
    pageInfo.page = 1;
    await getAssetData();
  }
  // add接口调用
  async function conAdd(data: any) {
    await addAsset(data);
    drawerVisible.value = false;
  }

  // edit接口调用
  async function conEdit(data: any) {
    const { name, category, status, description, value, id } = data;
    await editAsset(id, { name, category, status, description, value });
    drawerVisible.value = false;
  }

  // 提交表单
  function submitForm(formEl: FormInstance | undefined) {
    if (!formEl) return;
    formEl.validate(async (valid, _fields) => {
      if (valid) {
        if (types.value === "Add") {
          await conAdd(ruleForm.value);
        } else {
          await conEdit(ruleForm.value);
        }
        await refreshAssetData()
      }
    });
  }

  // 重置表单数据的函数
  function resetFormData() {
    ruleForm.value = { ...defaultFormData };
    if (ruleFormRef.value) {
      ruleFormRef.value.clearValidate?.();
    }
  }

  // Edit/Add
  function handleType(type: string, item?: any) {
    if (type === "edit") {
      drawerVisible.value = true;
      types.value = "Edit";
      ruleForm.value = JSON.parse(JSON.stringify(item));
    }
    if (type === "add") {
      drawerVisible.value = true;
      types.value = "Add";
      resetFormData();
    }
  }

  // 清空表单（仅重置表单显示）
  function resetForm(formEl: FormInstance | undefined) {
    if (!formEl) return;
    formEl.resetFields();
    resetFormData();
  }

  // 模态框关闭置空数据
  function resetData() {
    resetForm(ruleFormRef.value);
  }

  // 删除
  function handleDelete(e: any) {
    ElMessageBox.confirm("确定要删除这条资产记录吗？", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(async () => {
        // 删除前先记录：当前页是否只剩最后一条
        const isLastItemOnCurrentPage = tableData.value.length === 1;

        await deleteAsset(e.id);
        drawerVisible.value = false;

        // 非第一页删除最后一条后，当前页会变成空页，自动回到上一页
        if (isLastItemOnCurrentPage && pageInfo.page > 1) {
          pageInfo.page -= 1;
        }
        await refreshAssetData()
      })
      .catch((err) => {
        console.log(err);
      });
  }

  // 分页变化
  async function handlePageChange(page: number) {
    pageInfo.page = page;
    await getAssetData();
  }
  return {
    assetNormal,
    assetRepairing,
    assetScraped,
    // 数据
    totalData,
    tableData,
    loading,
    drawerVisible,
    types,
    ruleFormRef,
    pageInfo,
    ruleForm,
    rules,
    assetTotal,

    // 函数
    getAssetData,
    submitForm,
    handleType,
    resetForm,
    resetData,
    handleDelete,
    handlePageChange,
    searchAsset,
    getBannerAssetData,
    refreshAssetData
  };
});

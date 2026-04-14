import { defineStore } from "pinia";
import { ref, reactive, computed } from "vue";
import { getAssetInfo, addAsset, editAsset, deleteAsset } from "../api/asset";
import { ElMessage, ElMessageBox } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";

export const useAssetStore = defineStore("asset", () => {
  // 所有资产数据
  const totalData = ref<any[]>([]);
  // 当前页的表格数据
  const tableData = ref<any[]>([]);
  // 加载状态
  const loading = ref(true);
  // 抽屉可见性
  const drawerVisible = ref(false);
  // 新增/编辑类型
  const types = ref("");
  // 表单引用
  const ruleFormRef = ref<FormInstance>();

  // 分页信息
  const pageInfo = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0,
  });

  // 计算当前页数量
  const nowPages = computed(() => pageInfo.currentPage * pageInfo.pageSize);

  // 资产总数（用于仪表盘显示）
  const assetTotal = computed(() => totalData.value.length);
  // 正常资产数量
  const assetNormal = computed(() =>
    totalData.value.filter((item) =>item.status === '1').length
  );
  // 维修中资产数量
  const assetRepairing = computed(() =>
    totalData.value.filter((item) => item.status ==='2').length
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
    userId: "",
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

  // 安全地从 sessionStorage 获取用户信息
  function getUserInfo() {
    try {
      const userInfoStr: any = sessionStorage.getItem("userInfo");
      const userInfo = JSON.parse(userInfoStr);
      return userInfo;
    } catch (error) {
      console.error("解析用户信息失败:", error);
      return null;
    }
  }

  // 获取资产数据
  async function getAssetData() {
    const userInfo = getUserInfo();
    if (!userInfo){ loading.value = false; return};
    loading.value = true;
    try {
      // console.log(typeof userInfo.userId)
      const res = await getAssetInfo(userInfo.userId);
      if (!res || !res.data) {
        ElMessage.error("获取数据失败");
        return;
      }
      totalData.value = res.data.asset || [];
      // 计算当前页的起始索引
      const startPage = (pageInfo.currentPage - 1) * pageInfo.pageSize;
      tableData.value = totalData.value.slice(startPage, nowPages.value);
      pageInfo.total = totalData.value.length;
    } catch (error: any) {
      tableData.value = [];
    } finally {
      setTimeout(() => {
        loading.value = false;
      }, 1000);
    }
  }

  // add接口调用
  async function conAdd(data: any) {
    await addAsset(data);
    drawerVisible.value = false;
  }

  // edit接口调用
  async function conEdit(data: any) {
    const userInfo = getUserInfo();
    const { name, category, status, description, value, id } = data;
    await editAsset(id, { name, category, status, description, value, userId: userInfo?.userId });
    drawerVisible.value = false;
    await getAssetData();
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
        getAssetData();
      }
    });
  }

  // 重置表单数据的函数
  function resetFormData() {
    const userInfo = getUserInfo();
    ruleForm.value = { ...defaultFormData, userId: userInfo?.userId };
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
        await deleteAsset(e.id);
        drawerVisible.value = false;
        getAssetData();
      })
      .catch((err) => {
        console.log(err);
      });
  }

  // 分页变化
  function handlePageChange(currentPage: number) {
    pageInfo.currentPage = currentPage;
    getAssetData();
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
  };
},{

});

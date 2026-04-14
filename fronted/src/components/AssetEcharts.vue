<template>
    <div class="asset-charts">
        <el-row :gutter="20">
            <!-- 资产分类饼图 -->
            <el-col :span="12">
                <el-card shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span>资产分类统计</span>
                            <el-button type="primary" size="small" @click="refreshCharts">
                                <el-icon>
                                    <Refresh />
                                </el-icon>
                            </el-button>
                        </div>
                    </template>
                    <v-chart :option="categoryPieOption" style="height: 350px" autoresize />
                </el-card>
            </el-col>
            <!-- 资产状态饼图 -->
            <el-col :span="12">
                <el-card shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span>资产状态分布</span>
                            <el-button type="primary" size="small" @click="refreshCharts">
                                <el-icon>
                                    <Refresh />
                                </el-icon>
                            </el-button>
                        </div>
                    </template>
                    <v-chart :option="statusPieOption" style="height: 350px" autoresize />
                </el-card>
            </el-col>
        </el-row>

        <el-row :gutter="20">
            <!-- 资产价值柱状图 -->
            <el-col :span="12">
                <el-card shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span>资产价值排行</span>
                            <el-button type="primary" size="small" @click="refreshCharts">
                                <el-icon>
                                    <Refresh />
                                </el-icon>
                            </el-button>
                        </div>
                    </template>
                    <v-chart :option="valueBarOption" style="height: 350px" autoresize />
                </el-card>
            </el-col>
            <!-- 资产增长趋势折线图 -->
            <el-col :span="12">
                <el-card shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span>资产增长趋势</span>
                            <el-select v-model="timeRange" size="small" style="width: 120px; margin-left: 10px"
                                @change="handleTimeRangeChange">
                                <el-option label="近7天" value="7" />
                                <el-option label="近30天" value="30" />
                                <el-option label="近90天" value="90" />
                            </el-select>
                        </div>
                    </template>
                    <v-chart :option="trendLineOption" style="height: 350px" autoresize />
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, BarChart, LineChart } from 'echarts/charts'
import {
    TitleComponent,
    TooltipComponent,
    LegendComponent,
    GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { Refresh } from '@element-plus/icons-vue'
import { useAssetStore } from '../store/asset'

use([
    CanvasRenderer,
    PieChart,
    BarChart,
    LineChart,
    TitleComponent,
    TooltipComponent,
    LegendComponent,
    GridComponent
])

const assetStore = useAssetStore()
const timeRange = ref('7')

const totalData = computed(() => assetStore.totalData)

// 资产分类饼图配置
const categoryPieOption = computed(() => {
    const categoryData = getCategoryData()
    return {
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e4e7ed',
            borderWidth: 1,
            textStyle: {
                color: '#606266'
            },
            formatter: '{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 'left',
            top: 'center',
            textStyle: {
                fontSize: 12,
                color: '#606266'
            },
            itemGap: 12
        },
        series: [
            {
                name: '资产分类',
                type: 'pie',
                radius: ['45%', '75%'],
                center: ['60%', '50%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 8,
                    borderColor: '#fff',
                    borderWidth: 3,
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.1)'
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 18,
                        fontWeight: 'bold',
                        color: '#303133'
                    },
                    itemStyle: {
                        shadowBlur: 20,
                        shadowColor: 'rgba(0, 0, 0, 0.3)'
                    }
                },
                labelLine: {
                    show: false
                },
                data: categoryData
            }
        ]
    }
})

// 资产状态饼图配置
const statusPieOption = computed(() => {
    const statusData = getStatusData()
    return {
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e4e7ed',
            borderWidth: 1,
            textStyle: {
                color: '#606266'
            },
            formatter: '{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 'left',
            top: 'center',
            textStyle: {
                fontSize: 12,
                color: '#606266'
            },
            itemGap: 12
        },
        series: [
            {
                name: '资产状态',
                type: 'pie',
                radius: ['50%', '80%'],
                center: ['60%', '50%'],
                data: statusData,
                itemStyle: {
                    borderRadius: 8,
                    borderColor: '#fff',
                    borderWidth: 3,
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.1)'
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 18,
                        fontWeight: 'bold',
                        color: '#303133'
                    },
                    itemStyle: {
                        shadowBlur: 20,
                        shadowColor: 'rgba(0, 0, 0, 0.3)'
                    }
                },
                labelLine: {
                    show: false
                }
            }
        ]
    }
})

// 资产价值柱状图配置
const valueBarOption = computed(() => {
    const valueData = getValueData()
    return {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            },
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e4e7ed',
            borderWidth: 1,
            textStyle: {
                color: '#606266'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: valueData.names,
            axisLabel: {
                rotate: 45,
                fontSize: 11,
                color: '#909399',
                interval: 0
            },
            axisLine: {
                lineStyle: {
                    color: '#e4e7ed'
                }
            }
        },
        yAxis: {
            type: 'value',
            axisLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            splitLine: {
                lineStyle: {
                    color: '#f0f2f5',
                    type: 'dashed'
                }
            },
            axisLabel: {
                color: '#909399'
            }
        },
        series: [
            {
                name: '资产价值',
                type: 'bar',
                data: valueData.values,
                barWidth: '50%',
                itemStyle: {
                    borderRadius: [4, 4, 0, 0],
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#667eea' },
                            { offset: 1, color: '#764ba2' }
                        ]
                    },
                    shadowBlur: 10,
                    shadowColor: 'rgba(102, 126, 234, 0.3)'
                },
                emphasis: {
                    itemStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: '#764ba2' },
                                { offset: 1, color: '#667eea' }
                            ]
                        },
                        shadowBlur: 20,
                        shadowColor: 'rgba(118, 75, 162, 0.5)'
                    }
                }
            }
        ]
    }
})

// 资产增长趋势折线图配置
const trendLineOption = computed(() => {
    const trendData = getTrendData()
    return {
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e4e7ed',
            borderWidth: 1,
            textStyle: {
                color: '#606266'
            }
        },
        legend: {
            data: ['新增资产', '总资产'],
            top: '5%',
            textStyle: {
                fontSize: 12,
                color: '#606266'
            },
            itemGap: 20
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '20%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: trendData.dates,
            axisLine: {
                lineStyle: {
                    color: '#e4e7ed'
                }
            },
            axisLabel: {
                color: '#909399',
                fontSize: 11
            },
            axisTick: {
                show: false
            }
        },
        yAxis: {
            type: 'value',
            axisLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            splitLine: {
                lineStyle: {
                    color: '#f0f2f5',
                    type: 'dashed'
                }
            },
            axisLabel: {
                color: '#909399'
            }
        },
        series: [
            {
                name: '新增资产',
                type: 'line',
                data: trendData.newAssets,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                lineStyle: {
                    width: 3,
                    color: '#667eea'
                },
                itemStyle: {
                    color: '#667eea',
                    borderColor: '#fff',
                    borderWidth: 2,
                    shadowBlur: 5,
                    shadowColor: 'rgba(102, 126, 234, 0.5)'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(102, 126, 234, 0.4)' },
                            { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
                        ]
                    }
                }
            },
            {
                name: '总资产',
                type: 'line',
                data: trendData.totalAssets,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                lineStyle: {
                    width: 3,
                    color: '#f093fb'
                },
                itemStyle: {
                    color: '#f093fb',
                    borderColor: '#fff',
                    borderWidth: 2,
                    shadowBlur: 5,
                    shadowColor: 'rgba(240, 147, 251, 0.5)'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(240, 147, 251, 0.4)' },
                            { offset: 1, color: 'rgba(240, 147, 251, 0.05)' }
                        ]
                    }
                }
            }
        ]
    }
})

// 获取分类数据
function getCategoryData() {
    const categoryMap = new Map()
    totalData.value.forEach((item: any) => {
        const count = categoryMap.get(item.category) || 0
        categoryMap.set(item.category, count + 1)
    })

    const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4']
    const data = Array.from(categoryMap.entries()).map(([name, value], index) => ({
        name,
        value,
        itemStyle: { color: colors[index % colors.length] }
    }))

    return data
}

// 获取状态数据
function getStatusData() {
    const statusMap = new Map([
        ['正常', 0],
        ['维修中', 0],
        ['已报废', 0]
    ])
    // console.log(totalData.value);

    totalData.value.forEach((item: any) => {
        // console.log(item,'item')
        const status = item.status === '1' ? '正常' : item.status === '2' ? '维修中' : '已报废'
        // console.log(status,'status')
        const count = statusMap.get(status) || 0
        // console.log(count,'count')
        statusMap.set(status, count + 1)
    })

    const colors = ['#67C23A', '#E6A23C', '#F56C6C']
    const data = Array.from(statusMap.entries()).map(([name, value], index) => ({
        name,
        value,
        itemStyle: { color: colors[index] }
    }))

    return data
}

// 获取价值数据（Top 10）
function getValueData() {
    const sortedData = [...totalData.value]
        .sort((a: any, b: any) => Number(b.value) - Number(a.value))
        .slice(0, 10)

    return {
        names: sortedData.map((item: any) => item.name),
        values: sortedData.map((item: any) => Number(item.value))
    }
}

// 获取趋势数据
function getTrendData() {
    const days = parseInt(timeRange.value)
    const dates: string[] = []
    let newAssets: number[] = []
    let totalAssets: number[] = []

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toLocaleDateString('zh-CN')
        dates.push(dateStr)
    }
    // 初始化趋势数据
    for (let i = 0; i < days; i++) {
        newAssets.push(0)
        totalAssets.push(0)
    }
    // 计算趋势数据
    totalData.value.forEach((item: any) => {
        if (!item.created_at) return

        const date = new Date(item.created_at)
        const dateStr = date.toLocaleDateString('zh-CN')

        for (let i = 0; i < dates.length; i++) {
            const trendDate = new Date(dates[i]!)
            if (date <= trendDate) {
                totalAssets[i]!++
            }
        }

        const index = dates.indexOf(dateStr)
        if (index !== -1) {
            newAssets[index]!++
        }
    })

    return { dates, newAssets, totalAssets }
}

function refreshCharts() {
    assetStore.getAssetData()
}

function handleTimeRangeChange() {
    // 重新计算趋势数据
    getTrendData()
}

onMounted(() => {
    assetStore.getAssetData()
})
</script>

<style scoped lang="scss">
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
</style>
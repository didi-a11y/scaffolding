<template>
    <div class="page-container">
        <!-- 数据统计 -->
        <el-row :gutter="10" justify="space-between">
            <el-col :span="24">
                <el-card class="box-card">
                    <div class="body">
                        <div class="chart-title">
                            <el-icon style="font-size: 20px; color: #409EFF; margin-right: 5px"><DataLine /></el-icon>
                            数据统计
                        </div>
                        <div ref="chartMain" class="echarts-container" style="width: 100%; height: 300px; min-height: 300px"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <p></p>
        <el-row :gutter="10" justify="space-between">
            <el-col :span="12">
                <el-card class="box-card">
                    <div class="body">
                        <div class="chart-title">
                            <el-icon style="font-size: 20px; color: #409EFF; margin-right: 5px"><TrendCharts /></el-icon>
                            订单统计
                        </div>
                        <div ref="chartOrder" class="echarts-container" style="width: 100%; height: 300px; min-height: 300px"></div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card class="box-card">
                    <div class="body">
                        <div class="chart-title">
                            <el-icon style="font-size: 20px; color: #67C23A; margin-right: 5px"><User /></el-icon>
                            注册用户统计
                        </div>
                        <div ref="chartUser" class="echarts-container" style="width: 100%; height: 300px; min-height: 300px"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <p></p>
        <el-row :gutter="10" justify="space-between">
            <el-col :span="12">
                <el-card class="box-card">
                    <template #header>
                        <div>
                            <el-icon style="font-size: 20px; margin-right: 5px"><Clock /></el-icon>
                            注册用户最近登录
                        </div>
                    </template>
                    <div class="body">
                        <el-table :data="loginLogData" stripe>
                            <el-table-column label="状态" min-width="60" prop="status">
                                <template #default="{ row }">
                                    <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                                        {{ row.status === 1 ? '成功' : '失败' }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="记录时间" min-width="120" prop="createTime" />
                            <el-table-column label="登录IP" min-width="100" prop="ip" />
                        </el-table>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card class="box-card">
                    <template #header>
                        <div>
                            <el-icon style="font-size: 20px; margin-right: 5px"><Document /></el-icon>
                            后台操作员日志
                        </div>
                    </template>
                    <div class="body">
                        <el-table :data="operateLogData" stripe>
                            <el-table-column label="操作员" min-width="100" prop="username" />
                            <el-table-column label="操作时间" min-width="120" prop="createTime" />
                            <el-table-column label="操作内容" min-width="200" prop="operation" />
                            <el-table-column label="操作IP" min-width="100" prop="ip" />
                        </el-table>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script>
import * as echarts from 'echarts';
import mockApi from '@/mock/index.js';

export default {
    name: 'Dashboard',
    data() {
        return {
            loginLogData: [],
            operateLogData: [],
            chartMain: null,
            chartOrder: null,
            chartUser: null,
        };
    },
    async mounted() {
        this.$nextTick(() => {
            this.drawMainChart();
            this.drawOrderChart();
            this.drawUserChart();
        });
        await this.loadData();

        this.handleResize = () => {
            this.chartMain?.resize();
            this.chartOrder?.resize();
            this.chartUser?.resize();
        };
        window.addEventListener('resize', this.handleResize);
    },
    beforeUnmount() {
        if (this.handleResize) {
            window.removeEventListener('resize', this.handleResize);
        }
        this.chartMain?.dispose();
        this.chartOrder?.dispose();
        this.chartUser?.dispose();
    },
    methods: {
        async loadData() {
            const stats = (await mockApi.getDashboardStats()).data;

            this.loginLogData = [
                { status: 1, createTime: '2026-03-25T09:00:00.000Z', ip: '192.168.1.100' },
                { status: 1, createTime: '2026-03-25T09:15:00.000Z', ip: '192.168.1.101' },
                { status: 0, createTime: '2026-03-25T10:00:00.000Z', ip: '10.0.0.55' },
                { status: 1, createTime: '2026-03-24T22:00:00.000Z', ip: '192.168.1.100' },
                { status: 1, createTime: '2026-03-24T08:30:00.000Z', ip: '192.168.1.102' },
            ];
            this.operateLogData = [
                { username: 'admin', createTime: '2026-03-25 09:05:00', operation: '查询用户列表', ip: '192.168.1.100' },
                { username: 'editor', createTime: '2026-03-25 10:30:00', operation: '编辑文章', ip: '192.168.1.101' },
                { username: 'admin', createTime: '2026-03-25 11:00:00', operation: '删除角色', ip: '192.168.1.100' },
            ];

            // 更新图表数据
            if (this.chartMain) {
                this.chartMain.setOption({
                    xAxis: { data: this.generateDates(14) },
                    series: [{ data: this.generateRandomData(14, 20, 150) }],
                });
            }
            if (this.chartOrder) {
                this.chartOrder.setOption({
                    xAxis: { data: stats.weeklyLabels },
                    series: [{ data: [0, 0, 1, 0, 25, 8, 0] }],
                });
            }
            if (this.chartUser) {
                this.chartUser.setOption({
                    xAxis: { data: stats.weeklyLabels },
                    series: [{ data: [0, 0, 0, 0, 0, 0, 0] }],
                });
            }
        },

        generateDates(count) {
            const dates = [];
            const today = new Date();
            for (let i = count - 1; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                const dd = String(d.getDate()).padStart(2, '0');
                dates.push(`${mm}-${dd}`);
            }
            return dates;
        },

        generateRandomData(count, min, max) {
            const data = [];
            for (let i = 0; i < count; i++) {
                data.push(Math.floor(Math.random() * (max - min + 1)) + min);
            }
            return data;
        },

        drawMainChart() {
            if (!this.$refs.chartMain) return;
            this.chartMain = echarts.init(this.$refs.chartMain);
            this.chartMain.setOption({
                tooltip: { trigger: 'axis' },
                xAxis: {
                    type: 'category',
                    data: [],
                    axisLabel: { rotate: 45, interval: 2 },
                },
                yAxis: { type: 'value' },
                series: [{
                    name: '新增数据',
                    data: [],
                    type: 'line',
                    smooth: true,
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
                            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' },
                        ]),
                    },
                    itemStyle: { color: '#409EFF' },
                    markLine: {
                        data: [{ type: 'average', name: '平均值', itemStyle: { color: 'blue' } }],
                    },
                }],
            });
        },

        drawOrderChart() {
            if (!this.$refs.chartOrder) return;
            this.chartOrder = echarts.init(this.$refs.chartOrder);
            this.chartOrder.setOption({
                tooltip: { trigger: 'axis' },
                xAxis: { type: 'category', data: [] },
                yAxis: { type: 'value' },
                series: [{
                    name: '订单统计',
                    data: [],
                    type: 'line',
                    smooth: true,
                    itemStyle: { color: '#409EFF' },
                }],
            });
        },

        drawUserChart() {
            if (!this.$refs.chartUser) return;
            this.chartUser = echarts.init(this.$refs.chartUser);
            this.chartUser.setOption({
                tooltip: { trigger: 'axis' },
                legend: { data: ['注册数量'] },
                xAxis: { type: 'category', data: [] },
                yAxis: { type: 'value' },
                series: [{
                    name: '注册数量',
                    type: 'bar',
                    data: [],
                    itemStyle: { color: '#67C23A' },
                    markLine: {
                        data: [{ type: 'average', name: '平均值', itemStyle: { color: 'blue' } }],
                    },
                }],
            });
        },
    },
};
</script>

<style lang="scss" scoped>
.chart-title {
    text-align: left;
    padding: 10px 0;
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    display: flex;
    align-items: center;
}
.page-container :deep(.box-card) {
    height: 100%;
    .el-card__header {
        text-align: left;
        height: 42px;
        padding: 10px;
    }
    .el-card__body {
        text-align: left;
        font-size: 14px;
    }
}
</style>

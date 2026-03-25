<template>
    <div class="page-container">
        <!-- 导航与工具栏 -->
        <el-row class="top-row">
            <el-col class="content-fit">
                <bread-crumb />
            </el-col>
            <el-col class="top-bar flex-grow">
                <el-form :inline="true" :model="filters" class="search-form">
                    <el-form-item>
                        <el-input
                            v-model="filters.value"
                            placeholder="请输入搜索内容"
                        >
                            <template #prepend>
                                <el-select
                                    v-model="filters.key"
                                    class="search-prepend"
                                    placeholder="请选择"
                                >
                                    <el-option
                                        v-for="item in searchFields"
                                        :key="item.prop"
                                        :label="item.label"
                                        :value="item.prop"
                                    />
                                </el-select>
                            </template>
                            <template #append>
                                <ext-button
                                    label="搜索"
                                    type="primary"
                                    @click="handleRefresh"
                                />
                            </template>
                        </el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button-group>
                            <el-tooltip content="刷新" placement="top">
                                <el-button round @click="handleRefresh">
                                    <el-icon><Refresh /></el-icon>
                                </el-button>
                            </el-tooltip>
                        </el-button-group>
                    </el-form-item>
                </el-form>
            </el-col>
        </el-row>

        <!--表格内容栏-->
        <ext-table
            :columns="columns"
            :count="paginated.attrs.count"
            :curr-page="paginated.attrs.currPage"
            :data="paginated.list"
            :show-operation="false"
            :page-size="paginated.attrs.limit"
            @query-for-paginated-list="queryForPaginatedList"
        />
    </div>
</template>

<script>
import { Refresh } from '@element-plus/icons-vue';
import extTable from '@/components/core/ext_table.vue';
import breadCrumb from '@/components/common/bread-crumb.vue';
import extButton from '@/components/core/ext_button.vue';
import mockApi from '@/mock/index.js';

export default {
    name: 'LoginLog',
    components: {
        extTable,
        breadCrumb,
        extButton,
        Refresh,
    },
    data() {
        return {
            filters: {
                key: 'username',
                value: '',
            },
            paginated: {
                attrs: {
                    searchKey: {},
                    currPage: 1,
                    offset: 0,
                    limit: 9,
                    count: 0,
                },
                list: [],
            },
        };
    },
    computed: {
        searchFields() {
            return [
                { prop: 'username', label: '用户名' },
                { prop: 'ip', label: 'IP地址' },
            ];
        },
        columns() {
            return [
                { prop: 'id', label: 'ID', width: 60, showOverflowTooltip: true },
                { prop: 'username', label: '用户名', width: 120, showOverflowTooltip: true },
                { prop: 'ip', label: 'IP地址', width: 140, showOverflowTooltip: true },
                { prop: 'location', label: '登录地点', width: 120, showOverflowTooltip: true },
                { prop: 'browser', label: '浏览器', width: 140, showOverflowTooltip: true },
                { prop: 'os', label: '操作系统', width: 130, showOverflowTooltip: true },
                {
                    prop: 'status',
                    label: '状态',
                    width: 80,
                    align: 'center',
                    formatter: (val) => val === 1 ? '成功' : '失败',
                    showOverflowTooltip: true,
                },
                { prop: 'message', label: '消息', minWidth: 150, showOverflowTooltip: true },
                { prop: 'createTime', label: '登录时间', width: 170, showOverflowTooltip: true },
            ];
        },
    },
    methods: {
        handleRefresh() {
            this.paginated.attrs.currPage = 1;
            this.paginated.attrs.offset = 0;
            this.queryForPaginatedList({ attrs: this.paginated.attrs, cb: () => {} });
        },
        async queryForPaginatedList(data) {
            if (data && data.attrs) {
                this.paginated.attrs.currPage = data.attrs.currPage || this.paginated.attrs.currPage;
                this.paginated.attrs.offset = data.attrs.offset !== undefined ? data.attrs.offset : this.paginated.attrs.offset;
                this.paginated.attrs.limit = data.attrs.limit || this.paginated.attrs.limit;
            }
            this.paginated.attrs.searchKey = {};
            if (this.filters.key && this.filters.value) {
                this.paginated.attrs.searchKey[this.filters.key] = this.filters.value;
            }
            const result = await mockApi.getLoginLogs(this.paginated.attrs);
            if (result.succeed === 1 && result.code === 200) {
                this.paginated.list = result.data.list;
                this.paginated.attrs.count = result.data.count;
            }
            if (data && data.cb) {
                data.cb();
            }
        },
    },
};
</script>

<style scoped lang="scss"></style>

<template>
    <div class="not-found">
        <div class="content">
            <h1 class="error-code">404</h1>
            <p class="error-text">抱歉，您访问的页面不存在</p>
            <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
        </div>
    </div>
</template>

<script>
export default { name: 'NotFound' };
</script>

<style lang="scss" scoped>
.not-found {
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
}

.content {
    text-align: center;
}

.error-code {
    font-size: 120px;
    font-weight: 700;
    color: #dcdfe6;
    line-height: 1;
    margin-bottom: 16px;
}

.error-text {
    font-size: 18px;
    color: #909399;
    margin-bottom: 32px;
}
</style>

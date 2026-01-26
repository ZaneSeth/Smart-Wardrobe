# 使用 Session Pooler 导入数据库到 Supabase
# 请替换以下变量为你的实际值

$pgRestorePath = "D:\PostgreSQL\17\bin\pg_restore.exe"
$connectionString = "postgresql://postgres:[YOUR-PASSWORD]@db.hcvcgoxwxjvsbxsnaflx.supabase.co:6543/postgres?sslmode=require"
$backupFile = "backup.dump"

# 执行导入
& $pgRestorePath --dbname=$connectionString --verbose --no-owner --no-acl $backupFile

Write-Host "导入完成！"
import { PrismaClient } from '@prisma/client'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { format } from 'date-fns'

const prisma = new PrismaClient()

interface BackupData {
  timestamp: string
  version: string
  groups: any[]
  users: any[]
}

async function createBackup() {
  try {
    const groups = await prisma.group.findMany({
      orderBy: { name: 'asc' },
    })

    const users = await prisma.user.findMany({
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { lastName: 'asc' },
    })

    const backupData: BackupData = {
      timestamp: new Date().toISOString(),
      version: '1.0',
      groups,
      users: users.map((user) => ({
        ...user,
        telephone: user.telephone ? user.telephone.toString() : null,
        groupName: user.group?.name || null,
      })),
    }

    const backupsDir = join(__dirname, 'backups')
    try {
      await mkdir(backupsDir, { recursive: true })
    } catch (error) {}

    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss')
    const filename = `backup_${timestamp}.json`
    const filepath = join(backupsDir, filename)

    await writeFile(filepath, JSON.stringify(backupData, null, 2), 'utf-8')

    console.log('Данные из базы данных успешно сохранены в файле:')
    console.log(`${filename}`)
    console.log(`Групп: ${groups.length}`)
    console.log(`Пользователей: ${users.length}`)
    console.log(`По адресу: ${filepath}`)
  } catch (error) {
    console.error('Восстановление не удалось', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

createBackup()

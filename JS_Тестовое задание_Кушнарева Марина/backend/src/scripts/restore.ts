import { PrismaClient } from '@prisma/client'
import { readFile, readdir } from 'fs/promises'
import { join } from 'path'

const prisma = new PrismaClient()

interface BackupData {
  timestamp: string
  version: string
  groups: any[]
  users: any[]
}

async function restoreBackup(backupFile?: string) {
  try {
    let backupPath: string

    if (backupFile) {
      backupPath = join(__dirname, 'backups', backupFile)
    } else {
      const backupsDir = join(__dirname, 'backups')
      const files = await readdir(backupsDir)
      const backupFiles = files.filter((f) => f.startsWith('backup_') && f.endsWith('.json'))

      if (backupFiles.length === 0) {
        throw new Error('Файлов для восстановления не найдено')
      }

      backupFiles.sort().reverse()
      backupPath = join(backupsDir, backupFiles[0])
      console.log(`Последний бэкап: ${backupFiles[0]}`)
    }

    const backupContent = await readFile(backupPath, 'utf-8')
    const backupData: BackupData = JSON.parse(backupContent)

    console.log(`Дата бэкапа: ${new Date(backupData.timestamp).toLocaleString()}`)
    console.log(`Групп: ${backupData.groups.length}`)
    console.log(`Пользователей: ${backupData.users.length}`)

    console.log('\nWARNING: Это действие удалит все существующие данные из БД!')
    console.log('Введите "Y"(на английском) чтобы продолжить:')

    await new Promise<void>((resolve) => {
      process.stdin.once('data', (data) => {
        const input = data.toString().trim()
        if (input !== 'Y' && input !== 'y') {
          console.log('Бэкап отменен')
          process.exit(0)
        }
        resolve()
      })
    })

    await prisma.user.deleteMany()
    await prisma.group.deleteMany()

    for (const group of backupData.groups) {
      await prisma.group.create({
        data: {
          id: group.id,
          name: group.name,
          description: group.description,
        },
      })
    }

    for (const user of backupData.users) {
      await prisma.user.create({
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          patronymic: user.patronymic,
          telephone: user.telephone ? BigInt(user.telephone) : null,
          groupId: user.groupId,
        },
      })
    }

    console.log('Восстановление завершено успешно!')
  } catch (error) {
    console.error('Восстановление не удалось', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
    process.exit(0)
  }
}

const backupFile = process.argv[2]
restoreBackup(backupFile)

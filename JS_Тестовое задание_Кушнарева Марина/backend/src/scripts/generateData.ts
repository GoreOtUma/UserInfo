import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const maleFirstNames = [
  'Иван',
  'Петр',
  'Алексей',
  'Сергей',
  'Дмитрий',
  'Андрей',
  'Михаил',
  'Владимир',
  'Николай',
  'Евгений',
]
const femaleFirstNames = [
  'Мария',
  'Анна',
  'Елена',
  'Ольга',
  'Наталья',
  'Ирина',
  'Светлана',
  'Татьяна',
  'Юлия',
  'Екатерина',
]

const maleLastNames = [
  'Иванов',
  'Петров',
  'Сидоров',
  'Смирнов',
  'Кузнецов',
  'Попов',
  'Васильев',
  'Новиков',
  'Федоров',
  'Морозов',
]
const femaleLastNames = [
  'Иванова',
  'Петрова',
  'Сидорова',
  'Смирнова',
  'Кузнецова',
  'Попова',
  'Васильева',
  'Новикова',
  'Федорова',
  'Морозова',
]

const malePatronymics = [
  'Иванович',
  'Петрович',
  'Алексеевич',
  'Сергеевич',
  'Дмитриевич',
  'Андреевич',
  'Михайлович',
  'Владимирович',
  'Николаевич',
  'Евгеньевич',
]
const femalePatronymics = [
  'Ивановна',
  'Петровна',
  'Алексеевна',
  'Сергеевна',
  'Дмитриевна',
  'Андреевна',
  'Михайловна',
  'Владимировна',
  'Николаевна',
  'Евгеньевна',
]

function transliterateToEnglish(text: string): string {
  const translitMap: { [key: string]: string } = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    ё: 'e',
    ж: 'zh',
    з: 'z',
    и: 'i',
    й: 'y',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'kh',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'shch',
    ъ: '',
    ы: 'y',
    ь: '',
    э: 'e',
    ю: 'yu',
    я: 'ya',
    А: 'A',
    Б: 'B',
    В: 'V',
    Г: 'G',
    Д: 'D',
    Е: 'E',
    Ё: 'E',
    Ж: 'Zh',
    З: 'Z',
    И: 'I',
    Й: 'Y',
    К: 'K',
    Л: 'L',
    М: 'M',
    Н: 'N',
    О: 'O',
    П: 'P',
    Р: 'R',
    С: 'S',
    Т: 'T',
    У: 'U',
    Ф: 'F',
    Х: 'Kh',
    Ц: 'Ts',
    Ч: 'Ch',
    Ш: 'Sh',
    Щ: 'Shch',
    Ъ: '',
    Ы: 'Y',
    Ь: '',
    Э: 'E',
    Ю: 'Yu',
    Я: 'Ya',
  }

  return text
    .split('')
    .map((char) => translitMap[char] || char)
    .join('')
}

function generateUserData(index: number) {
  const isMale = Math.random() > 0.5

  let firstName, lastName, patronymic

  if (isMale) {
    firstName = maleFirstNames[Math.floor(Math.random() * maleFirstNames.length)]
    lastName = maleLastNames[Math.floor(Math.random() * maleLastNames.length)]
    patronymic = malePatronymics[Math.floor(Math.random() * malePatronymics.length)]
  } else {
    firstName = femaleFirstNames[Math.floor(Math.random() * femaleFirstNames.length)]
    lastName = femaleLastNames[Math.floor(Math.random() * femaleLastNames.length)]
    patronymic = femalePatronymics[Math.floor(Math.random() * femalePatronymics.length)]
  }

  const engFirstName = transliterateToEnglish(firstName.toLowerCase())
  const engLastName = transliterateToEnglish(lastName.toLowerCase())

  const email = `${engFirstName}-${engLastName}${index}@example.com`

  return {
    firstName,
    lastName,
    patronymic,
    email,
    telephone: BigInt(7900000000 + Math.floor(Math.random() * 100000000)),
    isMale,
  }
}

async function generateTestData() {
  try {
    await prisma.user.deleteMany()
    await prisma.group.deleteMany()

    const groups = [
      { name: 'Руководство', description: '' },
      { name: 'Бухгалтерия', description: 'Не работают по четвергам' },
      { name: 'Отдел кадров', description: 'Основной телефон: +7 (495) 123-45-67' },
      { name: 'IT отдел', description: 'Айтишники' },
      { name: 'Маркетинговый отдел', description: 'Маркетинг и реклама' },
      { name: 'Другое', description: '' },
    ]

    const createdGroups = []
    for (const group of groups) {
      const created = await prisma.group.create({ data: group })
      createdGroups.push(created)
    }

    let maleCount = 0
    let femaleCount = 0

    for (let i = 0; i < 320; i++) {
      const userData = generateUserData(i)
      const { firstName, lastName, patronymic, email, telephone, isMale } = userData

      if (isMale) maleCount++
      else femaleCount++

      const user = {
        email,
        firstName,
        lastName,
        patronymic,
        telephone: BigInt(7900000000 + Math.floor(Math.random() * 100000000)),
        groupId: Math.random() > 0.3 ? createdGroups[Math.floor(Math.random() * createdGroups.length)].id : null,
      }

      await prisma.user.create({ data: user })
    }

    const userCount = await prisma.user.count()
    const groupCount = await prisma.group.count()
    const usersWithGroups = await prisma.user.count({ where: { groupId: { not: null } } })

    console.log(`Всего пользователей: ${userCount}`)
    console.log(`Мужчин: ${maleCount}`)
    console.log(`Женщин: ${femaleCount}`)
    console.log(`\nГрупп: ${groupCount}`)
    console.log(`Пользователей с группами: ${usersWithGroups}`)
    console.log(`Пользователей без групп: ${userCount - usersWithGroups}`)

    console.log('\nИтого в группах:')
    for (const group of createdGroups) {
      const groupUserCount = await prisma.user.count({ where: { groupId: group.id } })
      console.log(`${group.name}: ${groupUserCount} пользователей`)
    }
  } catch (error) {
    console.error('Ошибка генерации данных', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

if (require.main === module) {
  generateTestData()
}

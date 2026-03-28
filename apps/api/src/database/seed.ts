import 'dotenv/config'

// Mengimpor helper hash password.
import { hash } from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'

import {
  Branch,
  Department,
  Permission,
  PolicyGroup,
  Position,
  PrismaClient,
  Role,
  Team,
  User,
} from '../generated/prisma/client.js'

function getRequiredEnv(name: string): string {
  const value = process.env[name]

  if (!value || value.trim() === '') {
    throw new Error(`Environment variable ${name} is required.`)
  }

  return value
}

const adapter = new PrismaPg({
  connectionString: getRequiredEnv('DATABASE_URL'),
})

// Prisma client for seeding
const prisma = new PrismaClient({ adapter })

type SeedPermission = {
  code: string
  name: string
}

type SeedRole = {
  code: string
  name: string
}

// Base permissions for phase 1.
const permissions: SeedPermission[] = [
  { code: 'roles.read', name: 'Read Roles' },
  { code: 'roles.assign', name: 'Assign Roles' },
  { code: 'users.read', name: 'Read Users' },
  { code: 'users.manage', name: 'Manage Users' },
  { code: 'policy-groups.read', name: 'Read Policy Groups' },
  { code: 'policy-groups.manage', name: 'Manage Policy Groups' },
  { code: 'organization.read', name: 'Read Organization' },
  { code: 'organization.manage', name: 'Manage Organization' },
]

// Mapping role ke permission codes.
const rolePermissionMap: Record<string, string[]> = {
  EMPLOYEE: [],
  MANAGER: ['users.read'],
  HR_OFFICER: [
    'users.read',
    'users.manage',
    'roles.read',
    'roles.assign',
    'policy-groups.read',
    'policy-groups.manage',
    'organization.read',
    'organization.manage',
  ],
  PAYROLL_OFFICER: ['users.read', 'organization.read', 'policy-groups.read'],
  FINANCE_REVIEWER: ['users.read', 'organization.read'],
  AUDITOR: ['users.read', 'roles.read', 'organization.read', 'policy-groups.read'],
  ADMINISTRATOR: permissions.map((item) => item.code),
  ATTENDANCE_STATION: [],
}

// Main seed function.
async function main() {
  // Ensure Prisma is connected to database.
  await prisma.$connect()

  // Upsert all base permissions.
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        code: permission.code,
      },
      update: {
        name: permission.name,
      },
      create: {
        code: permission.code,
        name: permission.name,
      },
    })
  }

  // Main system roles list.
  const roles: SeedRole[] = [
    { code: 'EMPLOYEE', name: 'Employee' },
    { code: 'MANAGER', name: 'Manager' },
    { code: 'HR_OFFICER', name: 'HR Officer' },
    { code: 'PAYROLL_OFFICER', name: 'Payroll Officer' },
    { code: 'FINANCE_REVIEWER', name: 'Finance Reviewer' },
    { code: 'AUDITOR', name: 'Auditor' },
    { code: 'ADMINISTRATOR', name: 'Administrator' },
    { code: 'ATTENDANCE_STATION', name: 'Attendance Station' },
  ]

  // Upsert semua role.
  for (const role of roles) {
    await prisma.role.upsert({
      where: {
        code: role.code,
      },
      update: {
        name: role.name,
      },
      create: {
        code: role.code,
        name: role.name,
        isSystem: true,
      },
    })
  }

  // Ambil semua role dan permission terbaru.
  const allRoles: Role[] = await prisma.role.findMany()
  const allPermissions: Permission[] = await prisma.permission.findMany()

  // Sinkronkan permission di masing-masing role.
  for (const role of allRoles) {
    // Permission codes milik role saat ini.
    const permissionCodes = rolePermissionMap[role.code] ?? []

    // Ambil permission IDs dari code.
    const permissionIds = allPermissions
      .filter((permission) => permissionCodes.includes(permission.code))
      .map((permission) => permission.id)

    // Hapus mapping lama agar seed idempotent.
    await prisma.rolePermission.deleteMany({
      where: {
        roleId: role.id,
      },
    })

    // Buat mapping role-permission baru.
    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      })
    }
  }

  // Upsert sample branch.
  const branch: Branch = await prisma.branch.upsert({
    where: {
      code: 'HQ',
    },
    update: {
      name: 'Headquarters',
    },
    create: {
    code: 'HQ',
      name: 'Headquarters',
      isActive: true,
    },
  })

  // Upsert sample department.
  const department: Department = await prisma.department.upsert({
    where: {
      code: 'HR',
    },
    update: {
      name: 'Human Resources',
      branchId: branch.id,
    },
    create: {
      code: 'HR',
      name: 'Human Resources',
      branchId: branch.id,
      isActive: true,
    },
  })

  // Upsert sample team.
  const team: Team = await prisma.team.upsert({
    where: {
      code: 'HR-OPS',
    },
    update: {
      name: 'HR Operations',
      departmentId: department.id,
    },
    create: {
      code: 'HR-OPS',
      name: 'HR Operations',
      departmentId: department.id,
      isActive: true,
    },
  })

  // Upsert sample position.
  const position: Position = await prisma.position.upsert({
    where: {
      code: 'HR-MANAGER',
    },
    update: {
      name: 'HR Manager',
      level: 3,
    },
    create: {
      code: 'HR-MANAGER',
      name: 'HR Manager',
      level: 3,
      isActive: true,
    },
  })

  // Upsert sample policy groups.
  const fixedOfficePolicy: PolicyGroup = await prisma.policyGroup.upsert({
    where: {
      code: 'FIXED_OFFICE_HOURS',
    },
    update: {
      name: 'Fixed Office Hours',
    },
    create: {
      code: 'FIXED_OFFICE_HOURS',
      name: 'Fixed Office Hours',
      description: 'Untuk staff kantor dengan jam kerja tetap',
    },
  })

  await prisma.policyGroup.upsert({
    where: {
      code: 'ROTATING_SHIFT',
    },
    update: {
      name: 'Rotating Shift',
    },
    create: {
      code: 'ROTATING_SHIFT',
      name: 'Rotating Shift',
      description: 'Untuk security dan tim shift',
    },
  })

  await prisma.policyGroup.upsert({
    where: {
      code: 'FLEXIBLE_EXECUTIVE',
    },
    update: {
      name: 'Flexible Executive',
    },
    create: {
      code: 'FLEXIBLE_EXECUTIVE',
      name: 'Flexible Executive',
      description: 'Untuk eksekutif dengan aturan lebih fleksibel',
    },
  })

  // Hash password admin seed.
  const adminPasswordHash = await hash(
    process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!',
    10,
  )

  // Upsert admin user utama.
  const adminUser: User = await prisma.user.upsert({
    where: {
      email: 'admin@example.com',
    },
    update: {
      fullName: 'System Administrator',
      passwordHash: adminPasswordHash,
      status: 'ACTIVE',
      branchId: branch.id,
      departmentId: department.id,
      teamId: team.id,
      positionId: position.id,
      policyGroupId: fixedOfficePolicy.id,
    },
    create: {
      email: 'admin@example.com',
      employeeId: 'EMP-ADMIN-001',
      fullName: 'System Administrator',
      passwordHash: adminPasswordHash,
      status: 'ACTIVE',
      isEmailVerified: true,
      branchId: branch.id,
      departmentId: department.id,
      teamId: team.id,
      positionId: position.id,
      policyGroupId: fixedOfficePolicy.id,
    },
  })

  // Ambil role administrator.
  const administratorRole: Role | null = await prisma.role.findUnique({
    where: {
      code: 'ADMINISTRATOR',
    },
  })

  // Ambil role employee.
  const employeeRole: Role | null = await prisma.role.findUnique({
    where: {
      code: 'EMPLOYEE',
    },
  })

  // Pasang role administrator ke admin user.
  if (administratorRole) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: administratorRole.id,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: administratorRole.id,
      },
    })
  }

  // Pasang role employee ke admin user juga agar multi-role support nyata.
  if (employeeRole) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: employeeRole.id,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: employeeRole.id,
      },
    })
  }

  // Pasang scope company ke admin.
  await prisma.userScopeAssignment.deleteMany({
    where: {
      userId: adminUser.id,
    },
  })

  await prisma.userScopeAssignment.create({
    data: {
      userId: adminUser.id,
      scopeType: 'COMPANY',
    },
  })

  // Log hasil seed agar mudah dicek di terminal.
  console.log('Seed selesai.')
  console.log('Admin email: admin@example.com')
  console.log(`Admin password: ${process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!'}`)
}

// Menjalankan seed.
main()
  .catch((error) => {
    // Tampilkan error jika seed gagal.
    console.error(error)
    // Exit process gagal.
    process.exit(1)
  })
  .finally(async () => {
    // Tutup koneksi Prisma di akhir.
    await prisma.$disconnect()
  })

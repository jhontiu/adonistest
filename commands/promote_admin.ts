import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class PromoteAdmin extends BaseCommand {
  static commandName = 'promote:admin'
  static description = 'Promote a user to admin role by email'

  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'Email of the user to promote' })
  declare email: string

  async run() {
    const { default: User } = await import('#models/user')
    const user = await User.findBy('email', this.email)

    if (!user) {
      this.logger.error(`User with email "${this.email}" not found.`)
      return
    }

    user.role = 'admin'
    await user.save()
    this.logger.success(`"${user.email}" is now an admin.`)
  }
}

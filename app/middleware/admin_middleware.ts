import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AdminMiddleware {
  async handle({ auth, response, session }: HttpContext, next: NextFn) {
    const user = auth.user!
    if (user.role !== 'admin') {
      session.flash('error', 'Access denied. Admin privileges required.')
      return response.redirect('/dashboard')
    }
    return next()
  }
}

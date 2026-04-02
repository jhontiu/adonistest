import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth_validator'

export default class AuthController {
  showLogin({ view, auth, response }: HttpContext) {
    if (auth.isAuthenticated) return response.redirect('/dashboard')
    return view.render('pages/auth/login')
  }

  showRegister({ view, auth, response }: HttpContext) {
    if (auth.isAuthenticated) return response.redirect('/dashboard')
    return view.render('pages/auth/register')
  }

  async register({ request, response, auth, session }: HttpContext) {
    const data = await request.validateUsing(registerValidator)
    const user = await User.create({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
    })
    await auth.use('web').login(user)
    session.flash('success', 'Welcome! Your account has been created.')
    return response.redirect('/dashboard')
  }

  async login({ request, response, auth, session }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)
    await auth.use('web').login(user)
    session.flash('success', `Welcome back, ${user.fullName ?? user.email}!`)
    return response.redirect('/dashboard')
  }

  async logout({ auth, response, session }: HttpContext) {
    await auth.use('web').logout()
    session.flash('success', 'You have been logged out.')
    return response.redirect('/login')
  }
}

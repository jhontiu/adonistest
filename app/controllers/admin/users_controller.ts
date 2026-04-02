import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { createUserValidator, updateUserValidator } from '#validators/user_validator'
import hash from '@adonisjs/core/services/hash'

export default class AdminUsersController {
  async index({ view, request }: HttpContext) {
    const page = request.input('page', 1)
    const search = request.input('search', '')

    const query = User.query().orderBy('created_at', 'desc')
    if (search) {
      query.where((q) => {
        q.whereILike('email', `%${search}%`).orWhereILike('full_name', `%${search}%`)
      })
    }

    const users = await query.paginate(page, 15)
    users.baseUrl('/admin/users')

    return view.render('pages/admin/users/index', { users, search })
  }

  create({ view }: HttpContext) {
    return view.render('pages/admin/users/create')
  }

  async store({ request, response, session }: HttpContext) {
    const data = await request.validateUsing(createUserValidator)
    await User.create({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      role: data.role,
    })
    session.flash('success', `User "${data.email}" created successfully.`)
    return response.redirect('/admin/users')
  }

  async edit({ view, params }: HttpContext) {
    const user = await User.findOrFail(params.id)
    return view.render('pages/admin/users/edit', { user })
  }

  async update({ request, response, params, session }: HttpContext) {
    const user = await User.findOrFail(params.id)
    const data = await request.validateUsing(updateUserValidator)

    user.fullName = data.fullName
    user.email = data.email
    user.role = data.role

    if (data.password) {
      user.password = await hash.make(data.password)
    }

    await user.save()
    session.flash('success', `User "${user.email}" updated successfully.`)
    return response.redirect('/admin/users')
  }

  async destroy({ params, response, session, auth }: HttpContext) {
    const user = await User.findOrFail(params.id)

    if (user.id === auth.user!.id) {
      session.flash('error', 'You cannot delete your own account.')
      return response.redirect('/admin/users')
    }

    await user.delete()
    session.flash('success', 'User deleted successfully.')
    return response.redirect('/admin/users')
  }
}

import type { HttpContext } from '@adonisjs/core/http'
import { updateProfileValidator } from '#validators/profile_validator'
import hash from '@adonisjs/core/services/hash'

export default class ProfileController {
  async show({ view, auth }: HttpContext) {
    return view.render('pages/profile', { user: auth.user! })
  }

  async update({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const data = await request.validateUsing(updateProfileValidator)

    if (data.password) {
      if (!data.currentPassword) {
        session.flash('inputErrorsBag', { currentPassword: 'Current password is required to set a new password.' })
        session.flash('old', request.all())
        return response.redirect('/profile')
      }

      const valid = await hash.verify(user.password, data.currentPassword)
      if (!valid) {
        session.flash('inputErrorsBag', { currentPassword: 'Current password is incorrect.' })
        session.flash('old', request.all())
        return response.redirect('/profile')
      }

      user.password = await hash.make(data.password)
    }

    user.fullName = data.fullName
    user.email = data.email
    await user.save()

    session.flash('success', 'Profile updated successfully.')
    return response.redirect('/profile')
  }
}

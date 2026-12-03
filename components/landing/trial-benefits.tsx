const benefits = [
  {
    number: '01',
    title: 'Coach-supported',
    description: 'A coach guides you throughout your workout.',
  },
  {
    number: '02',
    title: '30-minute workouts',
    description: 'A complete strength and cardio session that fits into your day.',
  },
  {
    number: '03',
    title: 'Your level. Your pace.',
    description: 'Beginners and experienced members are welcome.',
  },
]

export function TrialBenefits() {
  return (
    <section className="bg-charcoal py-10 sm:py-12" aria-labelledby="trial-benefits-heading">
      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        <h2
          id="trial-benefits-heading"
          className="mb-5 font-display text-xl font-black uppercase tracking-tight text-foreground sm:text-2xl"
        >
          What makes TENROUNDS different?
        </h2>
        <div className="grid gap-5 sm:grid-cols-3 sm:gap-6">
          {benefits.map((benefit) => (
            <article key={benefit.number} className="flex gap-4 border-t border-steel pt-5">
              <span className="font-display text-xs font-bold text-neon-blue">{benefit.number}</span>
              <div>
                <h3 className="font-display text-sm font-bold uppercase text-foreground">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-light-grey">{benefit.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

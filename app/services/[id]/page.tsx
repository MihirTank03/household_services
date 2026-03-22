'use client'

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import {
  Star,
  Verified,
  Clock,
  AlertCircle,
  ThumbsUp,
  MessageCircle,
  Share2,
  ArrowRight,
  Shield,
  Crown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getServiceById } from "@/lib/services-data";
import { useAuth } from "@/hooks/use-auth";

const mockServiceDetail = {
  id: '1',
  name: 'Professional Home Cleaning',
  category: 'Cleaning',
  rating: 4.8,
  reviewCount: 324,
  image: '/images/cleaning-service.jpg',
  description: 'Professional home cleaning service that transforms your living space. We use eco-friendly products and modern techniques to ensure your home is spotless and fresh.',
  features: [
    'Eco-friendly cleaning products',
    'Professional trained staff',
    'Flexible scheduling',
    'Satisfaction guarantee',
    '24/7 customer support'
  ],
  packages: [
    {
      id: 'basic',
      name: 'Basic Service',
      price: 199,
      duration: '2 hours',
      description: 'Perfect for regular maintenance',
      included: [
        'Dusting and vacuuming',
        'Kitchen cleaning',
        'Bathroom cleaning',
        'Floor mopping'
      ],
      isPopular: true
    },
    {
      id: 'premium',
      name: 'Premium Service',
      price: 299,
      duration: '6 hours',
      description: 'Choose your own professional by rating',
      included: [
        'Everything in Basic',
        'Carpet shampooing',
        'Upholstery cleaning',
        'Wall and ceiling cleaning',
        'Steam cleaning'
      ],
      isPopular: false
    }
  ],
  providers: [
    {
      id: 'p1',
      name: 'Sarah Johnson',
      rating: 4.9,
      reviewCount: 156,
      verified: true,
      hourlyRate: 500,
      jobsCompleted: 342,
      yearsExperience: 5,
      description: 'Expert in cleaning and organization',
      availability: 'Available today'
    },
    {
      id: 'p2',
      name: 'Michael Chen',
      rating: 4.7,
      reviewCount: 98,
      verified: true,
      hourlyRate: 450,
      jobsCompleted: 201,
      yearsExperience: 3,
      description: 'Specializes in eco-friendly cleaning',
      availability: 'Available tomorrow'
    }
  ],
  reviews: [
    {
      id: 'r1',
      customerName: 'Rajesh Kumar',
      rating: 5,
      date: '2024-01-15',
      title: 'Excellent service!',
      text: 'The service provider was punctual, professional, and thorough. My home looks absolutely spotless. Highly recommended!',
      helpful: 24
    },
    {
      id: 'r2',
      customerName: 'Sneha Desai',
      rating: 4,
      date: '2024-01-12',
      title: 'Great work, very satisfied',
      text: 'They did a wonderful job with the cleaning. Very careful with furniture and belongings. Will definitely book again.',
      helpful: 18
    }
  ],
  faqs: [
    {
      question: 'How long does the cleaning service take?',
      answer: 'Basic service takes about 2 hours, and Premium service takes about 6 hours.'
    },
    {
      question: 'What is the difference between Basic and Premium?',
      answer: 'In Basic, a request is sent to all available professionals and the first to confirm gets the job. In Premium, you choose your own professional based on their rating and experience.'
    },
    {
      question: 'Do you use safe cleaning products?',
      answer: 'Yes, we exclusively use eco-friendly and non-toxic cleaning products that are safe for children and pets.'
    },
    {
      question: 'Can I reschedule or cancel my booking?',
      answer: 'You can reschedule up to 24 hours before the appointment at no extra cost.'
    },
    {
      question: 'What if I\'m not satisfied with the service?',
      answer: 'We offer a 100% satisfaction guarantee. If you\'re not completely satisfied, we\'ll re-do the service at no additional cost.'
    }
  ]
}

export default function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [selectedPackage, setSelectedPackage] = useState(mockServiceDetail.packages[0])
  const [selectedProvider, setSelectedProvider] = useState<typeof mockServiceDetail.providers[0] | null>(null)
  const [helpfulReviews, setHelpfulReviews] = useState<Set<string>>(new Set())
  const [sortBy, setSortBy] = useState('recent')
  const [dbProviders, setDbProviders] = useState<any[]>([])

  const isPremium = selectedPackage.id === 'premium'

  // When switching to Basic, clear the selected provider
  useEffect(() => {
    if (!isPremium) {
      setSelectedProvider(null)
    }
  }, [isPremium])

  // Fetch real matching professionals from the database for Premium selection
  useEffect(() => {
    if (isPremium) {
      fetch(`http://localhost:5000/api/services/${unwrappedParams.id}/professionals`, { credentials: "include" })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          setDbProviders(data || []);
        })
        .catch(() => setDbProviders([]));
    }
  }, [isPremium, unwrappedParams.id])

  const toggleHelpful = (reviewId: string) => {
    const newHelpful = new Set(helpfulReviews)
    if (newHelpful.has(reviewId)) {
      newHelpful.delete(reviewId)
    } else {
      newHelpful.add(reviewId)
    }
    setHelpfulReviews(newHelpful)
  }

  const sortedReviews = [...mockServiceDetail.reviews].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.date).getTime() - new Date(a.date).getTime()
    if (sortBy === 'helpful') return b.helpful - a.helpful
    if (sortBy === 'highest') return b.rating - a.rating
    return a.rating - b.rating
  })

  const realService = getServiceById(unwrappedParams.id) || getServiceById('cleaner'); // Fallback to cleaner if not found

  const service = {
    ...mockServiceDetail,
    id: realService?.id || mockServiceDetail.id,
    name: realService?.name || mockServiceDetail.name,
    category: realService?.name || mockServiceDetail.category, // Use name since we don't have separate category in services-data
    image: mockServiceDetail.image,
    description: realService?.description || mockServiceDetail.description,
    features: realService?.includes || mockServiceDetail.features,
    icon: realService?.icon || Sparkles,
  }

  const handleProceedToBooking = () => {
    // Build the booking URL
    const queryParams = new URLSearchParams();
    const slug = service.id;
    queryParams.set('service', slug);
    queryParams.set('package', selectedPackage.id);

    // Calculate total price based on package
    let totalPrice = selectedPackage.price;
    if (isPremium && selectedProvider) {
      // Premium is base price + professional's hourly rate
      const selectedDbProvider = dbProviders.find(p => p.id === selectedProvider.id);
      const hourlyRate = selectedDbProvider?.hourly_rate || (selectedProvider as any).hourlyRate || 500;
      totalPrice += hourlyRate;
      queryParams.set('provider', selectedProvider.id);
    }
    queryParams.set('price', totalPrice.toString());

    router.push(`/booking?${queryParams.toString()}`);
  }

  const canProceed = !isPremium || selectedProvider !== null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="section-hero border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/services" className="inline-flex items-center text-primary hover:text-primary/80 mb-8 transition-colors">
            <ArrowRight className="mr-2 h-4 w-4 rotate-180" /> Back to Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Service Image */}
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <div className="rounded-3xl overflow-hidden glass-card h-[400px] flex items-center justify-center relative group p-0 border-white/10">
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e1a] via-transparent to-transparent opacity-80" />
              </div>
            </div>

            {/* Service Info */}
            <div className="flex flex-col justify-between animate-in fade-in slide-in-from-right-4 duration-500">
              <div>
                <Badge className="mb-6 bg-primary/20 text-primary border-primary/20 hover:bg-primary/30 py-1.5 px-4 rounded-full">
                  {service.category}
                </Badge>
                <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-6 glass-text leading-tight">
                  {service.name}
                </h1>

                {/* Note: Ratings and reviews are removed from the service level, 
                    as they are better suited for individual professionals. */}

                {/* Description */}
                <p className="text-gray-400 text-lg mb-8 leading-relaxed max-w-xl">
                  {service.description}
                </p>

                {/* Features */}
                <div className="space-y-4">
                  <h3 className="font-bold text-white uppercase tracking-wider text-sm">What's included in this service</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {service.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-gray-300 bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs shrink-0">✓</div>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-4 mt-12">
                <Button size="lg" className="flex-1 bg-primary hover:opacity-90 font-bold px-8 h-14 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                  onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Book Now
                </Button>
                <Button size="lg" variant="outline" className="border-white/10 text-white hover:bg-white/10 h-14 px-6 backdrop-blur-md">
                  <Share2 size={20} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-16">
            {/* Pricing Packages — only Basic & Premium */}
            <section id="packages">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1.5 bg-secondary rounded-full"></div>
                <h2 className="text-3xl font-display font-black text-white">Choose Your Package</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {service.packages.map((pkg) => (
                  <Card
                    key={pkg.id}
                    className={`relative p-8 cursor-pointer transition-all duration-300 border bg-white/[0.02] backdrop-blur-md flex flex-col ${selectedPackage.id === pkg.id
                      ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                      : 'border-white/5 hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    onClick={() => setSelectedPackage(pkg)}
                  >
                    {pkg.isPopular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-secondary text-white border-0 py-1 px-4 rounded-full font-bold shadow-lg">Most Popular</Badge>
                      </div>
                    )}
                    {pkg.id === 'premium' && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-400 text-white border-0 py-1 px-4 rounded-full font-bold shadow-lg flex items-center gap-1">
                          <Crown size={14} /> Premium
                        </Badge>
                      </div>
                    )}
                    <h3 className="font-black text-white mb-2 text-xl">{pkg.name}</h3>
                    <div className="mb-6">
                      <div className="text-3xl font-black text-primary">₹{pkg.price}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1.5 mt-2">
                        <Clock size={16} className="text-gray-600" /> {pkg.duration}
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 mb-2 flex-1">{pkg.description}</p>
                    {/* Show how booking works for each type */}
                    <div className={`text-xs mb-4 px-3 py-2 rounded-lg border ${pkg.id === 'basic'
                      ? 'bg-blue-500/5 border-blue-500/20 text-blue-400'
                      : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                      }`}>
                      {pkg.id === 'basic'
                        ? '🔔 Request sent to all available professionals — first to confirm gets the job'
                        : '⭐ You choose your own professional by their rating & experience'}
                    </div>
                    <ul className="space-y-3 text-sm mb-6">
                      {pkg.included.slice(0, 3).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-gray-300">
                          <span className="text-primary mt-1 shrink-0">✓</span> <span>{item}</span>
                        </li>
                      ))}
                      {pkg.included.length > 3 && (
                        <li className="text-primary font-bold pl-7">+{pkg.included.length - 3} more features</li>
                      )}
                    </ul>
                    <Button
                      variant={selectedPackage.id === pkg.id ? "default" : "outline"}
                      className={`w-full font-bold ${selectedPackage.id === pkg.id ? 'bg-primary' : 'border-white/10 text-white'}`}
                    >
                      {selectedPackage.id === pkg.id ? 'Selected' : 'Choose Package'}
                    </Button>
                  </Card>
                ))}
              </div>
            </section>

            {/* Provider Selection — ONLY shown for Premium */}
            {isPremium && (
              <section>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-8 w-1.5 bg-amber-500 rounded-full"></div>
                  <h2 className="text-3xl font-display font-black text-white">Select a Professional</h2>
                </div>
                <p className="text-gray-400 mb-8 flex items-center gap-2">
                  <Crown size={16} className="text-amber-400" />
                  Premium lets you choose your preferred professional. Sorted by rating.
                </p>
                <div className="space-y-6">
                  {(dbProviders.length > 0 ? dbProviders : service.providers).map((provider: any) => {
                    const provId = provider.user_id?.toString() || provider.id;
                    return (
                      <Card
                        key={provId}
                        className={`p-8 cursor-pointer transition-all duration-300 border bg-white/[0.02] backdrop-blur-md group ${selectedProvider?.id === provId
                          ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                          : 'border-white/5 hover:border-white/20'
                          }`}
                        onClick={() => setSelectedProvider({ ...provider, id: provId })}
                      >
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
                          <div className="relative">
                            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-secondary p-0.5">
                              <div className="w-full h-full rounded-2xl bg-[#0a0e1a] flex items-center justify-center font-black text-3xl text-white">
                                {(provider.username || provider.name || '?')[0].toUpperCase()}
                              </div>
                            </div>
                            {(provider.verified !== false) && (
                              <div className="absolute -bottom-2 -right-2 bg-blue-500 border-4 border-[#0a0e1a] rounded-full p-1 text-white shadow-xl">
                                <Verified size={16} fill="currentColor" />
                              </div>
                            )}
                          </div>
                          <div className="flex-grow text-center sm:text-left">
                            <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 mb-4">
                              <div>
                                <h3 className="text-2xl font-black text-white mb-1">{(provider as any).username || provider.name}</h3>
                                <p className="text-sm text-gray-500 font-medium">{(provider as any).service_category || provider.description}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 p-4 rounded-xl bg-white/[0.03] border border-white/5 mb-6">
                              <div>
                                <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
                                  <Star size={18} className="fill-amber-400 text-amber-400" />
                                  <span className="font-black text-white">{provider.rating || 0}</span>
                                </div>
                                <p className="text-xs text-gray-500 uppercase tracking-tight">{provider.reviewCount || 0} reviews</p>
                              </div>
                              <div>
                                <div className="font-black text-white text-lg">{provider.total_jobs || provider.jobsCompleted || 0}</div>
                                <p className="text-xs text-gray-500 uppercase tracking-tight">Jobs done</p>
                              </div>
                              <div>
                                <div className="font-black text-white text-lg">{provider.experience_years || provider.yearsExperience || 0}</div>
                                <p className="text-xs text-gray-500 uppercase tracking-tight">Years exp.</p>
                              </div>
                              <div>
                                <div className="font-black text-primary text-xl">₹{provider.hourly_rate || provider.hourlyRate || 0}</div>
                                <p className="text-xs text-gray-500 uppercase tracking-tight">Per hour</p>
                              </div>
                            </div>
                            <Button
                              className={`w-full sm:w-auto font-bold px-8 ${selectedProvider?.id === provId ? 'bg-primary' : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'}`}
                            >
                              {selectedProvider?.id === provId ? 'Selected Provider' : 'Select Professional'}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Basic info message */}
            {!isPremium && (
              <section>
                <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/20">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <h4 className="font-black text-white text-sm mb-2 uppercase tracking-tight">How Basic Booking Works</h4>
                      <p className="text-sm text-gray-400">
                        Your service request will be sent to all available professionals in this category.
                        The first professional to confirm will be assigned to your booking.
                        You&apos;ll be notified once a professional accepts your request.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Reviews Section */}
            <section>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-4">
                  <div className="h-8 w-1.5 bg-accent rounded-full"></div>
                  <h2 className="text-3xl font-display font-black text-white">Customer Reviews</h2>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                  className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="recent" className="bg-[#0f172a] text-white">Most Recent</option>
                  <option value="helpful" className="bg-[#0f172a] text-white">Most Helpful</option>
                  <option value="highest" className="bg-[#0f172a] text-white">Highest Rated</option>
                  <option value="lowest" className="bg-[#0f172a] text-white">Lowest Rated</option>
                </select>
              </div>
              <div className="space-y-6">
                {sortedReviews.map((review) => (
                  <Card key={review.id} className="p-8 border border-white/5 bg-white/[0.02] backdrop-blur-md">
                    <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-primary/20 text-primary flex items-center justify-center font-black text-xl flex-shrink-0 border border-primary/20">
                        {review.customerName[0]}
                      </div>
                      <div className="flex-grow w-full">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                          <h4 className="font-black text-white text-lg">{review.customerName}</h4>
                          <span className="text-xs text-gray-500 font-medium uppercase tracking-widest">{review.date}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-white/5 border border-white/5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-white/10'}
                              />
                            ))}
                          </div>
                          <span className="font-bold text-gray-200">{review.title}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-400 text-lg leading-relaxed italic mb-8 border-l-4 border-white/5 pl-6">"{review.text}"</p>
                    <div className="flex items-center gap-6 pt-6 border-t border-white/5">
                      <button
                        onClick={() => toggleHelpful(review.id)}
                        className={`flex items-center gap-2.5 text-sm transition-all py-2 px-4 rounded-xl ${helpfulReviews.has(review.id)
                          ? 'text-primary bg-primary/10 border border-primary/20 font-bold'
                          : 'text-gray-500 hover:text-white bg-white/5 border border-transparent'
                          }`}
                      >
                        <ThumbsUp size={16} className={helpfulReviews.has(review.id) ? 'fill-current' : ''} />
                        Helpful ({review.helpful + (helpfulReviews.has(review.id) ? 1 : 0)})
                      </button>
                      <button className="flex items-center gap-2.5 text-sm text-gray-500 hover:text-white py-2 px-4 rounded-xl transition-colors">
                        <MessageCircle size={16} />
                        Reply
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1.5 bg-emerald-500 rounded-full"></div>
                <h2 className="text-3xl font-display font-black text-white">Frequently Asked Questions</h2>
              </div>
              <Accordion type="single" collapsible className="space-y-4">
                {service.faqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`} className="border border-white/5 bg-white/[0.01] rounded-2xl px-6 transition-all data-[state=open]:bg-white/[0.03] data-[state=open]:border-primary/20">
                    <AccordionTrigger className="hover:no-underline py-6">
                      <span className="text-left font-bold text-gray-200 text-lg">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-6 text-gray-400 text-base leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </div>

          {/* Right Column - Sticky Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="p-8 bg-[#0d121f] border-2 border-primary/30 shadow-[0_0_40px_rgba(59,130,246,0.1)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] -z-10" />
                <h3 className="font-black text-white mb-8 text-2xl uppercase tracking-tight">Booking Summary</h3>
                <div className="space-y-6 mb-8">
                  {/* Package Price Details */}
                  {selectedPackage && (
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                      <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Package Base</p>
                        <p className="font-black text-white text-lg flex justify-between items-center">
                          {selectedPackage.name} <span>₹{selectedPackage.price}</span>
                        </p>
                      </div>

                      {/* Professional Selection Details for Premium */}
                      {isPremium && selectedProvider && (() => {
                        const selectedDbProvider = dbProviders.find(p => p.id === selectedProvider.id);
                        const hourlyRate = selectedDbProvider?.hourly_rate || (selectedProvider as any).hourlyRate || 500;
                        return (
                          <div className="pt-3 border-t border-white/10">
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Professional Addition</p>
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-bold text-white text-sm">{(selectedProvider as any).username || selectedProvider.name}</p>
                              <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 py-0 px-1.5 text-[0.6rem]">
                                Verified
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center text-sm font-medium text-amber-400">
                              <span>Hourly Rate / Surcharge</span>
                              <span>+₹{hourlyRate}</span>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="pt-3 border-t border-white/10">
                        <div className="flex justify-between items-center">
                          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total</p>
                          <p className="text-2xl font-black text-primary">
                            ₹{selectedPackage.price + (isPremium && selectedProvider ? (dbProviders.find(p => p.id === selectedProvider.id)?.hourly_rate || (selectedProvider as any).hourlyRate || 500) : 0)}
                          </p>
                        </div>
                        <p className={`text-xs mt-2 text-right ${selectedPackage.id === 'basic' ? 'text-blue-400' : 'text-amber-400'}`}>
                          {selectedPackage.id === 'basic' ? 'Auto-assigned professional' : 'Custom professional included'}
                        </p>
                      </div>
                    </div>
                  )}
                  {isPremium && !selectedProvider && (
                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                      <p className="text-xs text-amber-400 font-medium">⚠ Please select a professional below to proceed</p>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <Button
                    className="w-full bg-primary hover:opacity-90 font-black text-white h-16 text-lg shadow-[0_0_20px_rgba(59,130,246,0.2)] disabled:opacity-50"
                    disabled={!canProceed || isAdmin}
                    onClick={handleProceedToBooking}
                    title={isAdmin ? "Admins cannot book services" : ""}
                  >
                    {isAdmin ? "ADMINS CANNOT BOOK" : "PROCEED TO BOOKING"}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-white/10 text-gray-400 hover:text-white h-12 backdrop-blur-md disabled:opacity-50"
                    disabled={isAdmin}
                    title={isAdmin ? "Admins cannot save services" : ""}
                  >
                    SAVE FOR LATER
                  </Button>
                </div>
              </Card>

              {/* Trust Badge */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 backdrop-blur-md">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                    <Shield size={24} />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-sm mb-2 uppercase tracking-tight">HomeServe Guarantee</h4>
                    <ul className="text-xs text-gray-400 space-y-2">
                      <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-blue-500" /> Verified & trusted professionals</li>
                      <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-blue-500" /> Secure encrypted payment protection</li>
                      <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-blue-500" /> Full money-back satisfaction guarantee</li>
                      <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-blue-500" /> Dedicated 24/7 customer support</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

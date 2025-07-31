import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Navigation from "@/components/navigation";
import SearchForm from "@/components/search-form";
import PropertyCard from "@/components/property-card";
import AgentCard from "@/components/agent-card";
import ContactForm from "@/components/contact-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Property, User } from "@shared/schema";
import { Home, Key, TrendingUp, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const [searchFilters, setSearchFilters] = useState<any>({});

  const { data: featuredProperties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties/featured"],
  });

  const { data: topAgents = [] } = useQuery<User[]>({
    queryKey: ["/api/agents/top"],
  });

  const handleSearch = (filters: any) => {
    setSearchFilters(filters);
    // Navigate to properties page with filters
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value as string);
    });
    window.location.href = `/properties?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative">
        <div 
          className="h-96 bg-cover bg-center"
          style={{
            backgroundImage: "linear-gradient(rgba(37, 99, 235, 0.7), rgba(37, 99, 235, 0.7)), url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=800')"
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-center w-full">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Find Your Perfect Home
              </h1>
              <p className="text-xl text-white mb-8">
                Professional real estate services you can trust
              </p>
              
              <SearchForm 
                onSearch={handleSearch}
                className="max-w-4xl mx-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-gray mb-4">Featured Properties</h2>
            <p className="text-neutral-gray text-lg">Discover our handpicked selection of premium properties</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.slice(0, 3).map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/properties">
              <Button className="btn-secondary px-8 py-3 font-medium">
                View All Properties
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Commercial Properties Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-gray mb-4">Commercial Properties</h2>
            <p className="text-neutral-gray text-lg">Investment and business opportunities</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-white rounded-lg shadow-lg overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                alt="Modern office building" 
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-lg text-sm font-medium">
                    Office Space
                  </span>
                  <span className="text-2xl font-bold text-primary-blue">$2.5M</span>
                </div>
                <h3 className="text-xl font-semibold text-dark-gray mb-2">Premium Office Building</h3>
                <p className="text-neutral-gray mb-3">Downtown Financial District</p>
                <div className="flex space-x-4 text-sm text-neutral-gray">
                  <span>10 floors</span>
                  <span>50,000 sqft</span>
                  <span>200 parking</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-lg shadow-lg overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1555636222-cae831e670b3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                alt="Retail shopping center" 
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-lg text-sm font-medium">
                    Retail
                  </span>
                  <span className="text-2xl font-bold text-primary-blue">$1.8M</span>
                </div>
                <h3 className="text-xl font-semibold text-dark-gray mb-2">Shopping Center</h3>
                <p className="text-neutral-gray mb-3">High Traffic Commercial Area</p>
                <div className="flex space-x-4 text-sm text-neutral-gray">
                  <span>15 units</span>
                  <span>25,000 sqft</span>
                  <span>8.5% ROI</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Top Agents */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-gray mb-4">Meet Our Top Agents</h2>
            <p className="text-neutral-gray text-lg">Experienced professionals ready to help you</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {topAgents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        </div>
      </section>

      {/* Property Interiors Showcase */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-gray mb-4">Stunning Interiors</h2>
            <p className="text-neutral-gray text-lg">Step inside our beautiful properties</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <img 
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Modern living room interior" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
            <img 
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Luxury kitchen interior" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
            <img 
              src="https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Elegant master bedroom" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
            <img 
              src="https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Modern spa bathroom" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
            <img 
              src="https://images.unsplash.com/photo-1449247709967-d4461a6a6103?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Spacious dining room" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
            <img 
              src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Home office interior" 
              className="rounded-lg shadow-lg hover:shadow-xl transition-shadow w-full h-64 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-gray mb-4">Our Services</h2>
            <p className="text-neutral-gray text-lg">Comprehensive real estate solutions</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-light-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="h-8 w-8 text-primary-blue" />
              </div>
              <h3 className="text-xl font-semibold text-dark-gray mb-3">Property Sales</h3>
              <p className="text-neutral-gray">Expert guidance through the entire buying and selling process</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-light-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <Key className="h-8 w-8 text-primary-blue" />
              </div>
              <h3 className="text-xl font-semibold text-dark-gray mb-3">Property Rentals</h3>
              <p className="text-neutral-gray">Find the perfect rental property or manage your investment</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-light-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-primary-blue" />
              </div>
              <h3 className="text-xl font-semibold text-dark-gray mb-3">Market Analysis</h3>
              <p className="text-neutral-gray">Professional property valuations and market insights</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-primary-blue">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-blue-100 text-lg">Contact us today for a free consultation</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <ContactForm />
            
            <div className="text-white">
              <h3 className="text-2xl font-semibold mb-6">Get in Touch</h3>
              <div className="space-y-6">
                <div className="flex items-center">
                  <MapPin className="h-6 w-6 mr-4" />
                  <div>
                    <p className="font-medium">Visit Our Office</p>
                    <p className="text-blue-100">123 Real Estate Blvd, Los Angeles, CA 90210</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="h-6 w-6 mr-4" />
                  <div>
                    <p className="font-medium">Call Us</p>
                    <p className="text-blue-100">(555) 123-REAL</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Mail className="h-6 w-6 mr-4" />
                  <div>
                    <p className="font-medium">Email Us</p>
                    <p className="text-blue-100">info@premierrealtyhub.com</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="h-6 w-6 mr-4" />
                  <div>
                    <p className="font-medium">Business Hours</p>
                    <p className="text-blue-100">Mon-Fri: 9AM-7PM, Sat-Sun: 10AM-5PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-gray text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">PremierRealtyHub</h3>
              <p className="text-gray-400 mb-4">Your trusted partner in real estate. Professional service, exceptional results.</p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/properties" className="text-gray-400 hover:text-white transition">Properties</Link></li>
                <li><Link href="/agents" className="text-gray-400 hover:text-white transition">Agents</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Services</h4>
              <ul className="space-y-2">
                <li><span className="text-gray-400">Property Management</span></li>
                <li><span className="text-gray-400">Market Analysis</span></li>
                <li><span className="text-gray-400">Investment Consulting</span></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Phone className="inline h-4 w-4 mr-2" />(555) 123-REAL</li>
                <li><Mail className="inline h-4 w-4 mr-2" />info@premierrealtyhub.com</li>
                <li><MapPin className="inline h-4 w-4 mr-2" />Los Angeles, CA</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-600 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 PremierRealtyHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

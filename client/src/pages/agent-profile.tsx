import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import Navigation from "@/components/navigation";
import PropertyCard from "@/components/property-card";
import ContactForm from "@/components/contact-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Property } from "@shared/schema";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  Home, 
  TrendingUp, 
  Award,
  ChevronLeft,
  Calendar
} from "lucide-react";
import { Link } from "wouter";

export default function AgentProfile() {
  const [, params] = useRoute("/agents/:id");
  const agentId = params?.id;

  const { data: agent, isLoading: agentLoading } = useQuery<User>({
    queryKey: ["/api/agents", agentId],
    queryFn: async () => {
      const response = await fetch(`/api/agents/${agentId}`);
      if (!response.ok) throw new Error('Agent not found');
      return response.json();
    },
    enabled: !!agentId,
  });

  const { data: agentProperties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/users", agentId, "properties"],
    queryFn: async () => {
      const response = await fetch(`/api/users/${agentId}/properties`);
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
    enabled: !!agentId,
  });

  if (agentLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="w-32 h-8 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="w-full h-64" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-dark-gray mb-4">Agent Not Found</h1>
            <p className="text-neutral-gray mb-6">
              The agent you're looking for doesn't exist or is no longer available.
            </p>
            <Link href="/agents">
              <Button className="btn-primary">Browse Agents</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fullName = `${agent.firstName || ''} ${agent.lastName || ''}`.trim() || agent.email;
  const activeProperties = agentProperties.filter(p => p.status === 'active');
  const soldProperties = agentProperties.filter(p => p.status === 'sold');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/agents">
            <Button variant="ghost" className="text-primary-blue hover:text-secondary-blue">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Agents
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Agent Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Agent Header */}
            <Card>
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                  <div className="flex-shrink-0">
                    {agent.profileImageUrl ? (
                      <img
                        src={agent.profileImageUrl}
                        alt={fullName}
                        className="w-32 h-32 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500 text-2xl font-semibold">
                          {(agent.firstName?.[0] || agent.email?.[0] || '?').toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-dark-gray mb-2">{fullName}</h1>
                    <p className="text-xl text-primary-blue mb-4">
                      {agent.agentSpecialty || "Real Estate Agent"}
                    </p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-neutral-gray mb-4">
                      <div className="flex items-center">
                        <Home className="h-4 w-4 mr-1" />
                        <span>{agent.salesCount || 0} Sales</span>
                      </div>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 mr-1" />
                        <span>{agent.rating || "0.0"} Rating</span>
                      </div>
                      {agent.agentLicense && (
                        <div className="flex items-center">
                          <Award className="h-4 w-4 mr-1" />
                          <span>Licensed #{agent.agentLicense}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {agent.phone && (
                        <a
                          href={`tel:${agent.phone}`}
                          className="flex items-center bg-primary-blue text-white px-4 py-2 rounded-lg text-sm hover:bg-secondary-blue transition"
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call
                        </a>
                      )}
                      {agent.email && (
                        <a
                          href={`mailto:${agent.email}`}
                          className="flex items-center border border-primary-blue text-primary-blue px-4 py-2 rounded-lg text-sm hover:bg-light-blue transition"
                        >
                          <Mail className="h-4 w-4 mr-2" />
                          Email
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* About */}
            {agent.agentBio && (
              <Card>
                <CardHeader>
                  <CardTitle>About {agent.firstName || 'Agent'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-neutral-gray leading-relaxed">{agent.agentBio}</p>
                </CardContent>
              </Card>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Home className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-dark-gray">{activeProperties.length}</p>
                  <p className="text-sm text-neutral-gray">Active Listings</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-dark-gray">{soldProperties.length}</p>
                  <p className="text-sm text-neutral-gray">Properties Sold</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <Star className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-dark-gray">{agent.rating || "0.0"}</p>
                  <p className="text-sm text-neutral-gray">Average Rating</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Listings */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-dark-gray">Current Listings</h2>
                {activeProperties.length > 6 && (
                  <Button variant="outline" size="sm">
                    View All ({activeProperties.length})
                  </Button>
                )}
              </div>
              
              {propertiesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-lg shadow-lg p-6">
                      <Skeleton className="w-full h-48 mb-4" />
                      <Skeleton className="h-4 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2 mb-4" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ))}
                </div>
              ) : activeProperties.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-dark-gray mb-2">No Active Listings</h3>
                    <p className="text-neutral-gray">
                      This agent doesn't have any active property listings at the moment.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeProperties.slice(0, 6).map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {agent.email && (
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-primary-blue mr-3" />
                    <div>
                      <p className="text-sm text-neutral-gray">Email</p>
                      <p className="font-medium">{agent.email}</p>
                    </div>
                  </div>
                )}
                
                {agent.phone && (
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-primary-blue mr-3" />
                    <div>
                      <p className="text-sm text-neutral-gray">Phone</p>
                      <p className="font-medium">{agent.phone}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-primary-blue mr-3" />
                  <div>
                    <p className="text-sm text-neutral-gray">Office</p>
                    <p className="font-medium">Los Angeles, CA</p>
                  </div>
                </div>
                
                {agent.agentLicense && (
                  <div className="flex items-center">
                    <Award className="h-5 w-5 text-primary-blue mr-3" />
                    <div>
                      <p className="text-sm text-neutral-gray">License</p>
                      <p className="font-medium">#{agent.agentLicense}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="p-6 space-y-3">
                {agent.phone && (
                  <a
                    href={`tel:${agent.phone}`}
                    className="w-full bg-primary-blue text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-secondary-blue transition flex items-center justify-center"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </a>
                )}
                
                {agent.email && (
                  <a
                    href={`mailto:${agent.email}`}
                    className="w-full border border-primary-blue text-primary-blue py-2 px-4 rounded-lg text-sm font-medium hover:bg-light-blue transition flex items-center justify-center"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </a>
                )}
                
                <Button variant="outline" className="w-full" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Meeting
                </Button>
              </CardContent>
            </Card>

            {/* Contact Form */}
            <ContactForm 
              agentId={agent.id}
              title={`Contact ${agent.firstName || 'Agent'}`}
              className="shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

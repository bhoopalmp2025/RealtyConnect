import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import PropertyCard from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Property, Appointment } from "@shared/schema";
import { Calendar, Home, Plus, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function HomePage() {
  const { user } = useAuth();

  const { data: featuredProperties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties/featured"],
  });

  const { data: userProperties = [] } = useQuery<Property[]>({
    queryKey: ["/api/users", user?.id, "properties"],
    enabled: !!user?.id,
  });

  const { data: appointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
    enabled: !!user?.id,
  });

  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.scheduledDate) > new Date())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-dark-gray mb-2">
            Welcome back, {user?.firstName || user?.email}!
          </h1>
          <p className="text-neutral-gray">
            Manage your properties and stay up to date with your real estate activities.
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-neutral-gray text-sm">My Properties</p>
                  <p className="text-2xl font-bold text-dark-gray">{userProperties.length}</p>
                </div>
                <Home className="h-8 w-8 text-primary-blue" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-neutral-gray text-sm">Upcoming Appointments</p>
                  <p className="text-2xl font-bold text-dark-gray">{upcomingAppointments.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary-blue" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-neutral-gray text-sm">Market Activity</p>
                  <p className="text-2xl font-bold text-dark-gray">Active</p>
                </div>
                <TrendingUp className="h-8 w-8 text-primary-blue" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Properties */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-dark-gray">My Properties</h2>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Property
                </Button>
              </Link>
            </div>

            {userProperties.length > 0 ? (
              <div className="space-y-4">
                {userProperties.slice(0, 3).map((property) => (
                  <Card key={property.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-dark-gray">{property.title}</h3>
                          <p className="text-sm text-neutral-gray">
                            {property.address}, {property.city}
                          </p>
                          <p className="text-lg font-bold text-primary-blue mt-1">
                            ${parseFloat(property.price).toLocaleString()}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          property.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {property.status}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {userProperties.length > 3 && (
                  <Link href="/dashboard">
                    <Button variant="outline" className="w-full">
                      View All Properties
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-dark-gray mb-2">No Properties Yet</h3>
                  <p className="text-neutral-gray mb-4">Start by adding your first property listing.</p>
                  <Link href="/dashboard">
                    <Button className="btn-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Property
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Upcoming Appointments */}
          <div>
            <h2 className="text-2xl font-bold text-dark-gray mb-6">Upcoming Appointments</h2>
            
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-dark-gray">{appointment.type}</h3>
                          <p className="text-sm text-neutral-gray">{appointment.clientName}</p>
                          <p className="text-sm text-primary-blue">
                            {new Date(appointment.scheduledDate).toLocaleDateString()} at{' '}
                            {new Date(appointment.scheduledDate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          appointment.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {appointment.status}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-dark-gray mb-2">No Upcoming Appointments</h3>
                  <p className="text-neutral-gray">Your scheduled appointments will appear here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Featured Properties */}
        <div className="mt-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-dark-gray">Featured Properties</h2>
            <Link href="/properties">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.slice(0, 3).map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

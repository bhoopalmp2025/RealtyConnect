import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import PropertyForm from "@/components/property-form";
import PropertyCard from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Property, Appointment, Inquiry } from "@shared/schema";
import { 
  Plus, 
  Home, 
  Calendar, 
  MessageSquare, 
  TrendingUp, 
  Edit, 
  Trash2,
  Eye,
  Clock
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | undefined>();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: userProperties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/users", user?.id, "properties"],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: inquiries = [], isLoading: inquiriesLoading } = useQuery<Inquiry[]>({
    queryKey: ["/api/inquiries"],
    enabled: !!user?.id && user?.isAgent,
    retry: false,
  });

  const deletePropertyMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      return await apiRequest("DELETE", `/api/properties/${propertyId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Property deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "properties"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete property. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const activeProperties = userProperties.filter(p => p.status === 'active');
  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.scheduledDate) > new Date())
    .slice(0, 5);
  const newInquiries = inquiries.filter(inq => inq.status === 'new');

  const handleDeleteProperty = (propertyId: string) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      deletePropertyMutation.mutate(propertyId);
    }
  };

  const handleEditProperty = (property: Property) => {
    setEditingProperty(property);
    setShowPropertyForm(true);
  };

  const handleClosePropertyForm = () => {
    setShowPropertyForm(false);
    setEditingProperty(undefined);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-dark-gray mb-2">Dashboard</h1>
            <p className="text-neutral-gray">
              Welcome back, {user?.firstName || user?.email}! Manage your properties and appointments.
            </p>
          </div>
          <Button 
            onClick={() => setShowPropertyForm(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Property
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-neutral-gray text-sm">Total Properties</p>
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
                  <p className="text-neutral-gray text-sm">Active Listings</p>
                  <p className="text-2xl font-bold text-dark-gray">{activeProperties.length}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-primary-blue" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-neutral-gray text-sm">Appointments</p>
                  <p className="text-2xl font-bold text-dark-gray">{upcomingAppointments.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary-blue" />
              </div>
            </CardContent>
          </Card>

          {user?.isAgent && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-neutral-gray text-sm">New Inquiries</p>
                    <p className="text-2xl font-bold text-dark-gray">{newInquiries.length}</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-primary-blue" />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="properties" className="space-y-6">
          <TabsList>
            <TabsTrigger value="properties">My Properties</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            {user?.isAgent && (
              <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
            )}
          </TabsList>

          {/* Properties Tab */}
          <TabsContent value="properties" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-dark-gray">My Properties</h2>
              <Button 
                onClick={() => setShowPropertyForm(true)}
                variant="outline"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New
              </Button>
            </div>

            {propertiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-96" />
                ))}
              </div>
            ) : userProperties.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-dark-gray mb-2">No Properties Yet</h3>
                  <p className="text-neutral-gray mb-6">
                    Start building your real estate portfolio by adding your first property.
                  </p>
                  <Button 
                    onClick={() => setShowPropertyForm(true)}
                    className="btn-primary"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Property
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userProperties.map((property) => (
                  <div key={property.id} className="relative group">
                    <PropertyCard property={property} />
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleEditProperty(property)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteProperty(property.id)}
                        disabled={deletePropertyMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <h2 className="text-2xl font-bold text-dark-gray">Upcoming Appointments</h2>

            {appointmentsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-dark-gray mb-2">No Upcoming Appointments</h3>
                  <p className="text-neutral-gray">
                    Your scheduled appointments will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-dark-gray">
                              {appointment.type === 'viewing' ? 'Property Viewing' : 'Consultation'}
                            </h3>
                            <Badge variant={
                              appointment.status === 'confirmed' ? 'default' : 'secondary'
                            }>
                              {appointment.status}
                            </Badge>
                          </div>
                          <p className="text-neutral-gray mb-1">
                            <strong>Client:</strong> {appointment.clientName}
                          </p>
                          <p className="text-neutral-gray mb-1">
                            <strong>Email:</strong> {appointment.clientEmail}
                          </p>
                          {appointment.clientPhone && (
                            <p className="text-neutral-gray mb-1">
                              <strong>Phone:</strong> {appointment.clientPhone}
                            </p>
                          )}
                          {appointment.notes && (
                            <p className="text-neutral-gray mt-2">
                              <strong>Notes:</strong> {appointment.notes}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="flex items-center text-primary-blue mb-1">
                            <Clock className="h-4 w-4 mr-1" />
                            <span className="font-medium">
                              {new Date(appointment.scheduledDate).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-gray">
                            {new Date(appointment.scheduledDate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          <p className="text-sm text-neutral-gray">
                            {appointment.duration} minutes
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Inquiries Tab (Agents Only) */}
          {user?.isAgent && (
            <TabsContent value="inquiries" className="space-y-6">
              <h2 className="text-2xl font-bold text-dark-gray">Recent Inquiries</h2>

              {inquiriesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : inquiries.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-dark-gray mb-2">No Inquiries Yet</h3>
                    <p className="text-neutral-gray">
                      Client inquiries will appear here when they contact you.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inquiry) => (
                    <Card key={inquiry.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-dark-gray">
                              {inquiry.firstName} {inquiry.lastName}
                            </h3>
                            <p className="text-neutral-gray">{inquiry.email}</p>
                            {inquiry.phone && (
                              <p className="text-neutral-gray">{inquiry.phone}</p>
                            )}
                          </div>
                          <Badge variant={
                            inquiry.status === 'new' ? 'default' : 
                            inquiry.status === 'responded' ? 'secondary' : 'outline'
                          }>
                            {inquiry.status}
                          </Badge>
                        </div>
                        
                        {inquiry.interest && (
                          <p className="text-sm text-neutral-gray mb-2">
                            <strong>Interest:</strong> {inquiry.interest}
                          </p>
                        )}
                        
                        <p className="text-neutral-gray">{inquiry.message}</p>
                        
                        <p className="text-xs text-neutral-gray mt-4">
                          {new Date(inquiry.createdAt).toLocaleDateString()} at{' '}
                          {new Date(inquiry.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>
      </div>

      {/* Property Form Dialog */}
      <Dialog open={showPropertyForm} onOpenChange={setShowPropertyForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProperty ? 'Edit Property' : 'Add New Property'}
            </DialogTitle>
          </DialogHeader>
          <PropertyForm 
            property={editingProperty}
            onSuccess={handleClosePropertyForm}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

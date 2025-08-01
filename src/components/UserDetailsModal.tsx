import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  User, 
  CreditCard, 
  Calendar, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle,
  Download,
  Eye
} from "lucide-react";

interface UserDetailsModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
}

const UserDetailsModal = ({ user, isOpen, onClose }: UserDetailsModalProps) => {
  const [activeTab, setActiveTab] = useState("profile");

  // Early return if user is null or undefined - prevents null pointer errors
  if (!user) {
    return null;
  }

  // Mock data for tickets and registrations - in real app this would come from API
  const userTickets = [
    {
      id: "tkt_001",
      eventName: "Summer Music Festival",
      date: "2024-07-15",
      time: "10:00 - 22:00",
      location: "Central Park",
      price: 100,
      purchaseDate: "2024-06-15",
      seatNumber: "A-123",
      checkInTime: null,
      status: "active"
    },
    {
      id: "tkt_002", 
      eventName: "Tech Conference 2024",
      date: "2024-08-22",
      time: "09:00 - 18:00",
      location: "Convention Center",
      price: 150,
      purchaseDate: "2024-07-10",
      seatNumber: "B-456",
      checkInTime: "2024-08-22 09:15:00",
      status: "checked-in"
    },
    {
      id: "tkt_003",
      eventName: "Food & Wine Expo",
      date: "2024-09-05",
      time: "11:00 - 20:00", 
      location: "Exhibition Hall",
      price: 75,
      purchaseDate: "2024-08-01",
      seatNumber: "C-789",
      checkInTime: null,
      status: "cancelled"
    }
  ];

  const userRegistrations = [
    {
      id: "evt_001",
      eventName: "Summer Music Festival", 
      eventId: "evt_001",
      registeredOn: "2024-06-15",
      status: "confirmed"
    },
    {
      id: "evt_002",
      eventName: "Tech Conference 2024",
      eventId: "evt_002", 
      registeredOn: "2024-07-10",
      status: "confirmed"
    },
    {
      id: "evt_003",
      eventName: "Food & Wine Expo",
      eventId: "evt_003",
      registeredOn: "2024-08-01", 
      status: "cancelled"
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="gradient-success text-white border-none">Active</Badge>;
      case "checked-in":
        return <Badge className="gradient-primary text-white border-none">Checked-In</Badge>;
      case "cancelled":
        return <Badge className="bg-red-500 text-white border-none">Cancelled</Badge>;
      case "confirmed":
        return <Badge className="gradient-success text-white border-none">Confirmed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalSpent = userTickets
    .filter(ticket => ticket.status !== "cancelled")
    .reduce((sum, ticket) => sum + ticket.price, 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden glass-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-xl gradient-text">
            <User className="h-5 w-5" />
            <span>User Details & Tickets</span>
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Complete user information, tickets, and event registrations
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-3 glass rounded-xl">
            <TabsTrigger 
              value="profile" 
              className="flex items-center space-x-2 data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
            </TabsTrigger>
            <TabsTrigger 
              value="tickets"
              className="flex items-center space-x-2 data-[state=active]:gradient-secondary data-[state=active]:text-primary-foreground"
            >
              <CreditCard className="h-4 w-4" />
              <span>Tickets</span>
            </TabsTrigger>
            <TabsTrigger 
              value="registrations"
              className="flex items-center space-x-2 data-[state=active]:gradient-accent data-[state=active]:text-white"
            >
              <Calendar className="h-4 w-4" />
              <span>Registrations</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            <TabsContent value="profile" className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* User Information */}
                <div className="lg:col-span-2">
                  <Card className="glass-card border-primary/20">
                    <CardHeader>
                      <CardTitle className="gradient-text">User Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-16 w-16 ring-2 ring-primary/20">
                          <AvatarImage src={user?.uploadedPhoto || user?.profileImage} alt={user?.name || 'User'} />
                          <AvatarFallback className="gradient-primary text-primary-foreground text-lg">
                            {user?.name ? user.name.split(' ').map((n: string) => n[0]).join('') : 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                          <h3 className="text-2xl font-bold gradient-text">{user?.name || user?.FullName || 'Unknown User'}</h3>
                          <p className="text-muted-foreground">User ID: {user?.id || user?._id || 'N/A'}</p>
                          {(user?.status === "verified" || user?.verificationStatus === "verified") && (
                            <Badge className="gradient-success text-white border-none">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3">
                            <Mail className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">Email</p>
                              <p className="font-medium">{user?.email || 'Not provided'}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Phone className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">Phone</p>
                              <p className="font-medium">{user?.phone || 'Not provided'}</p>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3">
                            <Calendar className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">Join Date</p>
                              <p className="font-medium">{user?.registrationDate || user?.createdAt || 'Unknown'}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Eye className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">Last Seen</p>
                              <p className="font-medium">2 hours ago</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-semibold gradient-text">Facial Recognition Data</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Face ID</p>
                            <p className="font-mono text-sm bg-muted/50 p-2 rounded">{user?.faceId || "Not generated"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Recognition ID</p>
                            <p className="font-mono text-sm bg-muted/50 p-2 rounded">rek_001</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Statistics */}
                <div>
                  <Card className="glass-card border-primary/20">
                    <CardHeader>
                      <CardTitle className="gradient-text">Statistics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold gradient-text">{userRegistrations.length}</div>
                        <p className="text-sm text-muted-foreground">Registered Events</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary">{userTickets.length}</div>
                        <p className="text-sm text-muted-foreground">Total Tickets</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">${totalSpent}</div>
                        <p className="text-sm text-muted-foreground">Total Spent</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tickets" className="space-y-4 animate-fade-in">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold gradient-text">User Tickets</h3>
                <Button variant="outline" size="sm" className="hover-glow">
                  <Download className="h-4 w-4 mr-2" />
                  Export Tickets
                </Button>
              </div>
              
              <div className="space-y-4">
                {userTickets.map((ticket) => (
                  <Card key={ticket.id} className="glass-card border-primary/20 hover-lift">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-semibold gradient-text">{ticket.eventName}</h4>
                          <p className="text-sm text-muted-foreground">Ticket ID: {ticket.id}</p>
                        </div>
                        {getStatusBadge(ticket.status)}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground">Date</p>
                            <p className="text-sm font-medium">{ticket.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground">Time</p>
                            <p className="text-sm font-medium">{ticket.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground">Location</p>
                            <p className="text-sm font-medium">{ticket.location}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CreditCard className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground">Price</p>
                            <p className="text-sm font-medium">${ticket.price}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Purchase Date</p>
                          <p className="font-medium">{ticket.purchaseDate}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Seat Number</p>
                          <p className="font-medium">{ticket.seatNumber}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Check-in Time</p>
                          <p className="font-medium">{ticket.checkInTime || "Not checked in"}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="registrations" className="space-y-4 animate-fade-in">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold gradient-text">Event Registrations</h3>
                <Button variant="outline" size="sm" className="hover-glow">
                  <Download className="h-4 w-4 mr-2" />
                  Export Registrations
                </Button>
              </div>

              <div className="space-y-4">
                {userRegistrations.map((registration) => (
                  <Card key={registration.id} className="glass-card border-primary/20 hover-lift">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-lg font-semibold gradient-text">{registration.eventName}</h4>
                          <p className="text-sm text-muted-foreground">Event ID: {registration.eventId}</p>
                          <p className="text-sm text-muted-foreground mt-1">Registered on: {registration.registeredOn}</p>
                        </div>
                        {getStatusBadge(registration.status)}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end pt-4 border-t border-border/20">
          <Button onClick={onClose} variant="outline" className="hover-glow">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserDetailsModal;
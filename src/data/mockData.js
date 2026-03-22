export const MOCK_DATA = {
  bins: [
    // BESANT NAGAR
    { id:"BIN_001", area:"Besant Nagar", location:"Beach Road Entrance", lat:12.9990, lng:80.2640, fillLevel:78, status:"warning", ward:"Ward 42", worker:"WKR_007" },
    { id:"BIN_002", area:"Besant Nagar", location:"4th Avenue Market", lat:13.0001, lng:80.2658, fillLevel:55, status:"warning", ward:"Ward 42", worker:"WKR_007" },
    { id:"BIN_003", area:"Besant Nagar", location:"ECR Signal Junction", lat:12.9978, lng:80.2701, fillLevel:91, status:"alert", ward:"Ward 42", worker:"WKR_007" },
    // ANNA NAGAR
    { id:"BIN_004", area:"Anna Nagar", location:"2nd Avenue Main Road", lat:13.0850, lng:80.2101, fillLevel:32, status:"normal", ward:"Ward 28", worker:"WKR_003" },
    { id:"BIN_005", area:"Anna Nagar", location:"Tower Park Entrance", lat:13.0872, lng:80.2089, fillLevel:67, status:"warning", ward:"Ward 28", worker:"WKR_003" },
    { id:"BIN_006", area:"Anna Nagar", location:"Shanthi Colony Bus Stop", lat:13.0831, lng:80.2134, fillLevel:85, status:"alert", ward:"Ward 28", worker:"WKR_003" },
    // T NAGAR
    { id:"BIN_007", area:"T Nagar", location:"Pondy Bazaar East", lat:13.0418, lng:80.2341, fillLevel:72, status:"warning", ward:"Ward 55", worker:"WKR_007" },
    { id:"BIN_008", area:"T Nagar", location:"Usman Road Central", lat:13.0401, lng:80.2298, fillLevel:88, status:"alert", ward:"Ward 55", worker:"WKR_007" },
    { id:"BIN_009", area:"T Nagar", location:"Panagal Park Gate", lat:13.0389, lng:80.2312, fillLevel:41, status:"normal", ward:"Ward 55", worker:"WKR_007" },
    // ADYAR
    { id:"BIN_010", area:"Adyar", location:"Signal Junction", lat:13.0067, lng:80.2573, fillLevel:28, status:"normal", ward:"Ward 39", worker:"WKR_003" },
    { id:"BIN_011", area:"Adyar", location:"Kasturba Nagar Stop", lat:13.0089, lng:80.2541, fillLevel:63, status:"warning", ward:"Ward 39", worker:"WKR_003" },
    { id:"BIN_012", area:"Adyar", location:"LB Road Opposite Titan", lat:13.0051, lng:80.2598, fillLevel:44, status:"normal", ward:"Ward 39", worker:"WKR_003" },
    // VELACHERY
    { id:"BIN_013", area:"Velachery", location:"Bus Terminus Platform 3", lat:12.9815, lng:80.2180, fillLevel:84, status:"alert", ward:"Ward 48", worker:"WKR_007" },
    { id:"BIN_014", area:"Velachery", location:"Phoenix Mall Road", lat:12.9798, lng:80.2201, fillLevel:38, status:"normal", ward:"Ward 48", worker:"WKR_007" },
    { id:"BIN_015", area:"Velachery", location:"Vijaya Nagar 1st Street", lat:12.9832, lng:80.2165, fillLevel:59, status:"warning", ward:"Ward 48", worker:"WKR_007" }
  ],
  alerts: [
    { id: 1, type: "OVERFLOW", binId: "BIN_003", time: "3:12 PM", status: "Active" },
    { id: 2, type: "COLLECTED", binId: "BIN_001", time: "4:05 PM", status: "Resolved" },
    { id: 3, type: "WARNING", binId: "BIN_001", time: "8:45 PM", status: "Active" }
  ],
  workers: [
    { id: "WKR_007", name: "Rajan", role: "Sanitary Worker", stats: { collections: 8, onTimeRate: 87, avgResponse: "18 mins" } }
  ],
  kabadiwalas: [
    { id: "KAB_001", name: "Selvam Traders", type: "Kabadiwala", earnings: 272, weight: 15.6, pickups: 4 }
  ],
  collections: [
    { id: 1, binId: "BIN_001", location: "Besant Nagar", time: "4:05 PM", fillAtCollection: 82, worker: "Rajan" },
    { id: 2, binId: "BIN_002", location: "T Nagar", time: "11:20 AM", fillAtCollection: 75, worker: "Rajan" }
  ],
  impact: {
    fuelSaved: 30,
    overflowReduced: 60,
    wasteValue: 272,
    collectionAccuracy: 100
  }
};

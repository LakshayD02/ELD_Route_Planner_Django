// Comprehensive list of US cities with state abbreviations
const US_CITIES = [
  // Alabama
  "Birmingham, AL", "Montgomery, AL", "Huntsville, AL", "Mobile, AL", "Tuscaloosa, AL",
  // Alaska
  "Anchorage, AK", "Fairbanks, AK", "Juneau, AK",
  // Arizona
  "Phoenix, AZ", "Tucson, AZ", "Mesa, AZ", "Scottsdale, AZ", "Chandler, AZ", "Tempe, AZ", "Flagstaff, AZ",
  // Arkansas
  "Little Rock, AR", "Fort Smith, AR", "Fayetteville, AR", "Springdale, AR",
  // California
  "Los Angeles, CA", "San Francisco, CA", "San Diego, CA", "San Jose, CA", "Sacramento, CA",
  "Fresno, CA", "Long Beach, CA", "Oakland, CA", "Bakersfield, CA", "Anaheim, CA",
  "Santa Ana, CA", "Riverside, CA", "Stockton, CA", "Irvine, CA", "Modesto, CA",
  "Santa Clara, CA", "Pasadena, CA", "Burbank, CA", "Santa Barbara, CA", "Palm Springs, CA",
  // Colorado
  "Denver, CO", "Colorado Springs, CO", "Aurora, CO", "Fort Collins, CO", "Boulder, CO", "Pueblo, CO",
  // Connecticut
  "Hartford, CT", "New Haven, CT", "Stamford, CT", "Bridgeport, CT", "Waterbury, CT",
  // Delaware
  "Wilmington, DE", "Dover, DE", "Newark, DE",
  // Florida
  "Miami, FL", "Orlando, FL", "Tampa, FL", "Jacksonville, FL", "St. Petersburg, FL",
  "Fort Lauderdale, FL", "Tallahassee, FL", "Gainesville, FL", "Pensacola, FL",
  "Sarasota, FL", "Naples, FL", "West Palm Beach, FL", "Fort Myers, FL", "Daytona Beach, FL",
  // Georgia
  "Atlanta, GA", "Savannah, GA", "Augusta, GA", "Columbus, GA", "Macon, GA", "Athens, GA",
  // Hawaii
  "Honolulu, HI", "Hilo, HI", "Kailua, HI",
  // Idaho
  "Boise, ID", "Meridian, ID", "Nampa, ID", "Idaho Falls, ID",
  // Illinois
  "Chicago, IL", "Aurora, IL", "Naperville, IL", "Springfield, IL", "Peoria, IL",
  "Rockford, IL", "Joliet, IL", "Champaign, IL", "Bloomington, IL",
  // Indiana
  "Indianapolis, IN", "Fort Wayne, IN", "Evansville, IN", "South Bend, IN", "Bloomington, IN",
  // Iowa
  "Des Moines, IA", "Cedar Rapids, IA", "Davenport, IA", "Sioux City, IA", "Iowa City, IA",
  // Kansas
  "Wichita, KS", "Overland Park, KS", "Kansas City, KS", "Topeka, KS", "Olathe, KS",
  // Kentucky
  "Louisville, KY", "Lexington, KY", "Bowling Green, KY", "Covington, KY", "Frankfort, KY",
  // Louisiana
  "New Orleans, LA", "Baton Rouge, LA", "Shreveport, LA", "Lafayette, LA", "Lake Charles, LA",
  // Maine
  "Portland, ME", "Augusta, ME", "Bangor, ME",
  // Maryland
  "Baltimore, MD", "Annapolis, MD", "Frederick, MD", "Rockville, MD", "College Park, MD",
  // Massachusetts
  "Boston, MA", "Worcester, MA", "Springfield, MA", "Cambridge, MA", "Lowell, MA", "Salem, MA",
  // Michigan
  "Detroit, MI", "Grand Rapids, MI", "Ann Arbor, MI", "Lansing, MI", "Flint, MI",
  "Kalamazoo, MI", "Dearborn, MI", "Sterling Heights, MI",
  // Minnesota
  "Minneapolis, MN", "St. Paul, MN", "Rochester, MN", "Duluth, MN", "Bloomington, MN",
  // Mississippi
  "Jackson, MS", "Gulfport, MS", "Biloxi, MS", "Hattiesburg, MS",
  // Missouri
  "Kansas City, MO", "St. Louis, MO", "Springfield, MO", "Columbia, MO", "Jefferson City, MO",
  // Montana
  "Billings, MT", "Missoula, MT", "Great Falls, MT", "Helena, MT",
  // Nebraska
  "Omaha, NE", "Lincoln, NE", "Bellevue, NE", "Grand Island, NE",
  // Nevada
  "Las Vegas, NV", "Reno, NV", "Henderson, NV", "North Las Vegas, NV", "Carson City, NV",
  // New Hampshire
  "Manchester, NH", "Nashua, NH", "Concord, NH",
  // New Jersey
  "Newark, NJ", "Jersey City, NJ", "Paterson, NJ", "Trenton, NJ", "Camden, NJ",
  "Atlantic City, NJ", "Elizabeth, NJ", "Edison, NJ",
  // New Mexico
  "Albuquerque, NM", "Santa Fe, NM", "Las Cruces, NM", "Rio Rancho, NM",
  // New York
  "New York, NY", "Buffalo, NY", "Rochester, NY", "Syracuse, NY", "Albany, NY",
  "Yonkers, NY", "Utica, NY", "White Plains, NY", "Ithaca, NY",
  // North Carolina
  "Charlotte, NC", "Raleigh, NC", "Greensboro, NC", "Durham, NC", "Winston-Salem, NC",
  "Fayetteville, NC", "Wilmington, NC", "Asheville, NC", "Chapel Hill, NC",
  // North Dakota
  "Fargo, ND", "Bismarck, ND", "Grand Forks, ND", "Minot, ND",
  // Ohio
  "Columbus, OH", "Cleveland, OH", "Cincinnati, OH", "Toledo, OH", "Akron, OH",
  "Dayton, OH", "Canton, OH", "Youngstown, OH",
  // Oklahoma
  "Oklahoma City, OK", "Tulsa, OK", "Norman, OK", "Broken Arrow, OK", "Edmond, OK",
  // Oregon
  "Portland, OR", "Eugene, OR", "Salem, OR", "Bend, OR", "Medford, OR",
  // Pennsylvania
  "Philadelphia, PA", "Pittsburgh, PA", "Allentown, PA", "Erie, PA", "Reading, PA",
  "Scranton, PA", "Harrisburg, PA", "Lancaster, PA", "Bethlehem, PA",
  // Rhode Island
  "Providence, RI", "Warwick, RI", "Cranston, RI", "Newport, RI",
  // South Carolina
  "Columbia, SC", "Charleston, SC", "Greenville, SC", "Myrtle Beach, SC", "Rock Hill, SC",
  // South Dakota
  "Sioux Falls, SD", "Rapid City, SD", "Aberdeen, SD",
  // Tennessee
  "Nashville, TN", "Memphis, TN", "Knoxville, TN", "Chattanooga, TN", "Clarksville, TN",
  // Texas
  "Houston, TX", "San Antonio, TX", "Dallas, TX", "Austin, TX", "Fort Worth, TX",
  "El Paso, TX", "Arlington, TX", "Corpus Christi, TX", "Plano, TX", "Laredo, TX",
  "Lubbock, TX", "Amarillo, TX", "Brownsville, TX", "McAllen, TX", "Midland, TX",
  "Waco, TX", "Beaumont, TX", "Odessa, TX",
  // Utah
  "Salt Lake City, UT", "Provo, UT", "West Valley City, UT", "Ogden, UT", "St. George, UT",
  // Vermont
  "Burlington, VT", "Montpelier, VT", "Rutland, VT",
  // Virginia
  "Virginia Beach, VA", "Norfolk, VA", "Richmond, VA", "Arlington, VA", "Chesapeake, VA",
  "Newport News, VA", "Alexandria, VA", "Roanoke, VA", "Charlottesville, VA",
  // Washington
  "Seattle, WA", "Spokane, WA", "Tacoma, WA", "Vancouver, WA", "Bellevue, WA",
  "Olympia, WA", "Everett, WA", "Kent, WA",
  // West Virginia
  "Charleston, WV", "Huntington, WV", "Morgantown, WV", "Wheeling, WV",
  // Wisconsin
  "Milwaukee, WI", "Madison, WI", "Green Bay, WI", "Kenosha, WI", "Racine, WI",
  // Wyoming
  "Cheyenne, WY", "Casper, WY", "Laramie, WY", "Gillette, WY",
  // Washington D.C.
  "Washington, DC",
];

export default US_CITIES;

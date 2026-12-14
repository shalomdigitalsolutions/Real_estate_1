import os
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import User, CustomerProfile, AgentProfile, Builder
from locations.models import State, District, City, Locality
from properties.models import Amenity, Property, PropertyImage, Project
from crm.models import Enquiry, SiteVisit
from platform_admin.models import (
    SubscriptionPlan, Payment, Banner, Advertisement,
    Testimonial, CMSPage, SEOMetadata, SiteSetting, ActivityLog,
)


STATES_AND_UTS = [
    ('Telangana', 'State', 'TS', 'Rangareddy', 'Hyderabad', True, 'HITEC City, Gachibowli & Kompally', 'assets/images/cities/hyderabad.jpg', [
        ('Gachibowli', '500032'), ('HITEC City', '500081'), ('Kondapur', '500084'), ('Banjara Hills', '500034'),
    ]),
    ('Andhra Pradesh', 'State', 'AP', 'NTR', 'Vijayawada', True, 'Benz Circle, MG Road & Poranki', 'assets/images/cities/vijayawada.jpg', [
        ('Benz Circle', '520010'), ('MG Road', '520002'), ('Poranki', '521137'),
    ]),
    ('Karnataka', 'State', 'KA', 'Bengaluru Urban', 'Bengaluru', True, 'Whitefield, Indiranagar & Koramangala', 'assets/images/cities/bengaluru.jpg', [
        ('Whitefield', '560066'), ('Indiranagar', '560038'), ('Koramangala', '560034'), ('HSR Layout', '560102'),
    ]),
    ('Tamil Nadu', 'State', 'TN', 'Chennai', 'Chennai', True, 'Adyar, OMR & Anna Nagar', 'assets/images/cities/chennai.jpg', [
        ('Adyar', '600020'), ('Anna Nagar', '600040'), ('OMR Sholinganallur', '600119'),
    ]),
    ('Maharashtra', 'State', 'MH', 'Mumbai City', 'Mumbai', True, 'Worli, Bandra & Powai', 'assets/images/cities/mumbai.jpg', [
        ('Worli', '400018'), ('Bandra West', '400050'), ('Powai', '400076'),
    ]),
    ('Haryana', 'State', 'HR', 'Gurugram', 'Delhi NCR', True, 'Gurugram, Noida & South Delhi', 'assets/images/cities/delhi-ncr.jpg', [
        ('DLF Phase 4', '122002'), ('Golf Course Road', '122009'),
    ]),
    ('West Bengal', 'State', 'WB', 'Kolkata', 'Kolkata', True, 'Salt Lake, New Town & Ballygunge', 'assets/images/cities/kolkata.jpg', [
        ('Salt Lake Sector V', '700091'), ('New Town', '700156'),
    ]),
    ('Gujarat', 'State', 'GJ', 'Ahmedabad', 'Ahmedabad', True, 'SG Highway, Satellite & Prahlad Nagar', 'assets/images/cities/ahmedabad.jpg', [
        ('SG Highway', '380054'), ('Satellite', '380015'),
    ]),
    ('Kerala', 'State', 'KL', 'Ernakulam', 'Kochi', True, 'Marine Drive, Kakkanad & Edappally', 'assets/images/cities/kochi.jpg', [
        ('Marine Drive', '682031'), ('Kakkanad', '682030'),
    ]),
    ('Rajasthan', 'State', 'RJ', 'Jaipur', 'Jaipur', True, 'Vaishali Nagar, Malviya Nagar & C-Scheme', 'assets/images/cities/jaipur.jpg', [
        ('Vaishali Nagar', '302021'), ('Malviya Nagar', '302017'),
    ]),
    ('Arunachal Pradesh', 'State', 'AR', 'Papum Pare', 'Itanagar', False, '', '', [('Naharlagun', '791110')]),
    ('Assam', 'State', 'AS', 'Kamrup Metropolitan', 'Guwahati', False, '', '', [('GS Road', '781005')]),
    ('Bihar', 'State', 'BR', 'Patna', 'Patna', False, '', '', [('Boring Road', '800001')]),
    ('Chhattisgarh', 'State', 'CG', 'Raipur', 'Raipur', False, '', '', [('Shankar Nagar', '492007')]),
    ('Goa', 'State', 'GA', 'North Goa', 'Panaji', False, '', '', [('Dona Paula', '403004')]),
    ('Himachal Pradesh', 'State', 'HP', 'Shimla', 'Shimla', False, '', '', [('Chotta Shimla', '171002')]),
    ('Jharkhand', 'State', 'JH', 'Ranchi', 'Ranchi', False, '', '', [('Lalpur', '834001')]),
    ('Madhya Pradesh', 'State', 'MP', 'Indore', 'Indore', False, '', '', [('Vijay Nagar', '452010')]),
    ('Manipur', 'State', 'MN', 'Imphal West', 'Imphal', False, '', '', [('Lamphelpat', '795004')]),
    ('Meghalaya', 'State', 'ML', 'East Khasi Hills', 'Shillong', False, '', '', [('Laitumkhrah', '793003')]),
    ('Mizoram', 'State', 'MZ', 'Aizawl', 'Aizawl', False, '', '', [('Zarkawt', '796001')]),
    ('Nagaland', 'State', 'NL', 'Kohima', 'Kohima', False, '', '', [('High School Colony', '797001')]),
    ('Odisha', 'State', 'OD', 'Khordha', 'Bhubaneswar', False, '', '', [('Patia', '751024')]),
    ('Punjab', 'State', 'PB', 'SAS Nagar', 'Mohali', False, '', '', [('Sector 70', '160071')]),
    ('Sikkim', 'State', 'SK', 'Gangtok', 'Gangtok', False, '', '', [('Tadong', '737102')]),
    ('Tripura', 'State', 'TR', 'West Tripura', 'Agartala', False, '', '', [('Krishnanagar', '799001')]),
    ('Uttar Pradesh', 'State', 'UP', 'Gautam Buddha Nagar', 'Noida', False, '', '', [('Sector 62', '201309')]),
    ('Uttarakhand', 'State', 'UK', 'Dehradun', 'Dehradun', False, '', '', [('Rajpur Road', '248001')]),
    ('Andaman and Nicobar Islands', 'Union Territory', 'AN', 'South Andaman', 'Sri Vijaya Puram', False, '', '', [('Aberdeen Bazaar', '744101')]),
    ('Chandigarh', 'Union Territory', 'CH', 'Chandigarh', 'Chandigarh', False, '', '', [('Sector 17', '160017')]),
    ('Dadra and Nagar Haveli and Daman and Diu', 'Union Territory', 'DN', 'Daman', 'Daman', False, '', '', [('Nani Daman', '396210')]),
    ('Delhi', 'Union Territory', 'DL', 'South Delhi', 'Delhi', False, '', '', [('Saket', '110017')]),
    ('Jammu and Kashmir', 'Union Territory', 'JK', 'Srinagar', 'Srinagar', False, '', '', [('Rajbagh', '190008')]),
    ('Ladakh', 'Union Territory', 'LA', 'Leh', 'Leh', False, '', '', [('Main Bazaar', '194101')]),
    ('Lakshadweep', 'Union Territory', 'LD', 'Lakshadweep', 'Kavaratti', False, '', '', [('Kavaratti Island', '682555')]),
    ('Puducherry', 'Union Territory', 'PY', 'Puducherry', 'Puducherry', False, '', '', [('White Town', '605001')]),
]

EXTRA_POPULAR_CITIES = [
    ('Telangana', 'Medchal-Malkajgiri', 'Secunderabad-Kompally', False, '', '', [('Kompally', '500014')]),
    ('Andhra Pradesh', 'Visakhapatnam', 'Visakhapatnam', True, 'RK Beach, MVP Colony & Madhurawada', 'assets/images/cities/visakhapatnam.jpg', [('Madhurawada', '530048'), ('RK Beach Road', '530002')]),
    ('Maharashtra', 'Pune', 'Pune', True, 'Hinjewadi, Baner & Kharadi', 'assets/images/cities/pune.jpg', [('Hinjewadi', '411057'), ('Baner', '411045')]),
]


class Command(BaseCommand):
    help = 'Seed Indian States/UTs, Cities, Localities, Sample Properties, Projects, Plans, Banners & CMS data into MySQL.'

    def add_arguments(self, parser):
        parser.add_argument('--with-test-users', action='store_true', help='Create local test customer/agent accounts (uses env SEED_DEFAULT_PASSWORD).')

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write('Seeding IndiaPropertyHub MySQL database...')

        # 1. Locations (All 28 States + 8 UTs)
        for name, ltype, code, d_name, c_name, popular, tagline, img, locs in STATES_AND_UTS:
            st, _ = State.objects.get_or_create(name=name, defaults={'location_type': ltype, 'code': code})
            dist, _ = District.objects.get_or_create(state=st, name=d_name)
            city, _ = City.objects.get_or_create(district=dist, name=c_name, defaults={'state': st, 'is_popular': popular, 'tagline': tagline, 'image_path': img})
            for loc_name, pin in locs:
                Locality.objects.get_or_create(city=city, name=loc_name, pin_code=pin)

        for st_name, d_name, c_name, popular, tagline, img, locs in EXTRA_POPULAR_CITIES:
            st = State.objects.get(name=st_name)
            dist, _ = District.objects.get_or_create(state=st, name=d_name)
            city, _ = City.objects.get_or_create(district=dist, name=c_name, defaults={'state': st, 'is_popular': popular, 'tagline': tagline, 'image_path': img})
            for loc_name, pin in locs:
                Locality.objects.get_or_create(city=city, name=loc_name, pin_code=pin)

        # 2. Settings, CMS, SEO, Plans, Banners, Testimonials
        SiteSetting.objects.get_or_create(id=1)
        SEOMetadata.objects.get_or_create(id=1)
        CMSPage.objects.get_or_create(
            slug='about',
            defaults={
                'title': 'Building India’s Most Trusted Digital Real Estate Ecosystem',
                'body': 'IndiaPropertyHub connects homebuyers, tenants, investors, property owners, RERA-registered agents, and top builders across all 28 Indian States and 8 Union Territories.',
            },
        )

        for plan_data in [
            ('Starter Owner', 0, 30, '30 Days', 2, 0, 'Free', ['Up to 2 Active Listings', 'Standard Search Visibility']),
            ('Growth Pro Agent', 2999, 90, '90 Days', 20, 4, 'Popular', ['Up to 20 Active Listings', '4 Featured Badges', 'Lead CRM']),
            ('Builder Enterprise', 9999, 180, '180 Days', 100, 20, 'Enterprise', ['Unlimited Project Units', '20 Featured Slots', 'CSV Analytics']),
        ]:
            SubscriptionPlan.objects.get_or_create(
                name=plan_data[0],
                defaults={
                    'price_inr': plan_data[1], 'duration_days': plan_data[2], 'duration_label': plan_data[3],
                    'listings_limit': plan_data[4], 'featured_slots': plan_data[5], 'badge': plan_data[6],
                    'features_json': plan_data[7],
                },
            )

        if not Banner.objects.exists():
            Banner.objects.create(
                title='Find Your Dream Property Across India',
                subtitle='Discover apartments, villas, independent houses, plots and commercial properties across India.',
                cta_text='Explore Properties',
                cta_link='property-listing.html',
                static_image_path='assets/images/banners/hero-indian-apartments.jpg',
                display_order=1,
            )

        if not Testimonial.objects.exists():
            for nm, ct, rev in [
                ('Siddharth Reddy', 'Hyderabad', 'Found our 3 BHK apartment in Gachibowli within two weeks with clear RERA IDs and verified agent support.'),
                ('Deepika Venkatesh', 'Bengaluru', 'Comparing Whitefield and Indiranagar apartments side-by-side saved us countless weekend drives.'),
                ('Prakash Narayana', 'Vijayawada', 'We listed our Benz Circle apartment and received genuine buyer enquiries within 48 hours.'),
            ]:
                Testimonial.objects.create(name=nm, city=ct, rating=5, review=rev)

        for bname, bcity, bst, bcnt, brera in [
            ('Sri Sai Infra Ventures', 'Hyderabad', 'Telangana', 6, 'P02200003910'),
            ('Prestige Urban Developers', 'Bengaluru', 'Karnataka', 14, 'PRM/KA/RERA/1251'),
            ('Amaravati Infra Group', 'Vijayawada', 'Andhra Pradesh', 5, 'P06170001842'),
        ]:
            Builder.objects.get_or_create(name=bname, defaults={'city': bcity, 'state': bst, 'projects_count': bcnt, 'rera_number': brera})

        # 3. Amenities
        amenity_objs = {}
        for am in ['Clubhouse', 'Swimming Pool', '24x7 Security', 'Power Backup', 'Gymnasium', 'Lift', 'EV Charging', 'Vaastu Compliant', 'Metro Connectivity']:
            amenity_objs[am], _ = Amenity.objects.get_or_create(name=am)

        # 4. Optional local test users & sample properties (marked is_sample_demo=True)
        seed_pw = os.environ.get('SEED_TEST_PASSWORD')
        if options['with_test_users'] and seed_pw:
            agent_user, created = User.objects.get_or_create(
                email='agent@indiapropertyhub.in',
                defaults={'username': 'agent@indiapropertyhub.in', 'full_name': 'Raghavendra Rao', 'phone': '+919849011223', 'role': 'agent', 'city': 'Hyderabad', 'state': 'Telangana'},
            )
            if created:
                agent_user.set_password(seed_pw)
                agent_user.save()
            AgentProfile.objects.get_or_create(user=agent_user, defaults={'account_type': 'Agent', 'business_name': 'Deccan Realty Advisors', 'rera_number': 'A02400001982', 'verification_status': 'verified', 'experience_years': '11 Years', 'deals_closed': 148, 'speciality': 'Gachibowli, HITEC City & Kompally'})

            cust_user, c_created = User.objects.get_or_create(
                email='customer@indiapropertyhub.in',
                defaults={'username': 'customer@indiapropertyhub.in', 'full_name': 'Karthik Sharma', 'phone': '+919876543210', 'role': 'customer', 'city': 'Hyderabad', 'state': 'Telangana'},
            )
            if c_created:
                cust_user.set_password(seed_pw)
                cust_user.save()
            CustomerProfile.objects.get_or_create(user=cust_user, defaults={'preferred_city': 'Hyderabad'})

            sample_props = [
                ('IPH-10001', '3 BHK Luxury Apartment in Gachibowli', 'Buy', 'Apartment', 'Telangana', 'Hyderabad', 'Gachibowli', '500032', 8500000, 'sale', 3, 1750, 'Sq.ft.', 'Semi-Furnished', 'P02400004812', True, 'active', 'assets/images/properties/hyd-gachibowli-apt.jpg'),
                ('IPH-10002', '4 BHK Independent Villa in Kompally', 'Buy', 'Villa', 'Telangana', 'Hyderabad', 'Kompally', '500014', 18000000, 'sale', 4, 3100, 'Sq.ft.', 'Semi-Furnished', 'P02200003910', True, 'active', 'assets/images/properties/hyd-kompally-villa.jpg'),
                ('IPH-10003', '2 BHK Apartment near Benz Circle, Vijayawada', 'Buy', 'Apartment', 'Andhra Pradesh', 'Vijayawada', 'Benz Circle', '520010', 5500000, 'sale', 2, 1180, 'Sq.ft.', 'Unfurnished', 'P06170001842', True, 'active', 'assets/images/properties/vja-benz-circle-apt.jpg'),
                ('IPH-10004', '3 BHK Premium Apartment in Whitefield', 'Buy', 'Apartment', 'Karnataka', 'Bengaluru', 'Whitefield', '560066', 12000000, 'sale', 3, 1920, 'Sq.ft.', 'Fully Furnished', 'PRM/KA/RERA/1251/446', True, 'active', 'assets/images/properties/blr-whitefield-apt.jpg'),
                ('IPH-10005', '3 BHK Sea-Facing Residence in Worli', 'Buy', 'Flat', 'Maharashtra', 'Mumbai', 'Worli', '400018', 42500000, 'sale', 3, 2150, 'Sq.ft.', 'Fully Furnished', 'P51900028412', True, 'active', 'assets/images/properties/mum-worli-highrise.jpg'),
                ('IPH-10006', '3 BHK Independent House in Adyar, Chennai', 'Buy', 'Independent House', 'Tamil Nadu', 'Chennai', 'Adyar', '600020', 21000000, 'sale', 3, 2450, 'Sq.ft.', 'Semi-Furnished', 'TN/29/Building/0142', False, 'active', 'assets/images/properties/che-adyar-house.jpg'),
                ('IPH-10007', '2 BHK Furnished Flat for Rent in Kondapur', 'Rent', 'Apartment', 'Telangana', 'Hyderabad', 'Kondapur', '500084', 32000, 'rent', 2, 1250, 'Sq.ft.', 'Fully Furnished', 'N/A', True, 'active', 'assets/images/properties/hyd-gachibowli-apt.jpg'),
                ('IPH-10009', 'Grade-A IT Office Space in Bagmane Tech Park', 'Commercial', 'Office Space', 'Karnataka', 'Bengaluru', 'Whitefield', '560066', 240000, 'rent', 0, 4200, 'Sq.ft.', 'Fully Furnished', 'PRM/KA/RERA/190814', True, 'active', 'assets/images/properties/commercial-it-park.jpg'),
                ('IPH-10011', 'CRDA Approved Residential Plot in Poranki, Vijayawada', 'Plots & Land', 'Residential Plot', 'Andhra Pradesh', 'Vijayawada', 'Poranki', '521137', 4400000, 'sale', 0, 220, 'Sq.yd.', 'Unfurnished', 'APCRDA/LP/2025/0419', True, 'active', 'assets/images/properties/blr-gated-community.jpg'),
                ('IPH-10013', '3 BHK Smart Residence in DLF Phase 4, Gurugram', 'New Projects', 'Apartment', 'Haryana', 'Delhi NCR', 'DLF Phase 4', '122002', 26500000, 'sale', 3, 2400, 'Sq.ft.', 'Semi-Furnished', 'RC/REP/HARERA/712', True, 'active', 'assets/images/properties/gurugram-essel-apt.jpg'),
                ('IPH-10016', '3 BHK Heritage-Style Villa in Vaishali Nagar, Jaipur', 'Buy', 'Villa', 'Rajasthan', 'Jaipur', 'Vaishali Nagar', '302021', 14500000, 'sale', 3, 2600, 'Sq.ft.', 'Fully Furnished', 'RAJ/P/2024/2890', False, 'pending', 'assets/images/properties/hyd-kompally-villa.jpg'),
            ]

            for uid, title, cat, ptype, st_n, ct_n, loc_n, pin, price, ptype_sr, bhk, area, unit, furn, rera, feat, app_st, img_p in sample_props:
                if Property.objects.filter(property_uid=uid).exists():
                    continue
                st_obj = State.objects.get(name=st_n)
                ct_obj = City.objects.filter(name=ct_n).first()
                pr = Property.objects.create(
                    property_uid=uid, owner=agent_user, agent_profile=agent_user.agent_profile,
                    title=title, description=f'Sample Indian demo listing in {loc_n}, {ct_n}.',
                    category=cat, property_type=ptype,
                    state=st_obj, district=ct_obj.district if ct_obj else None, city=ct_obj,
                    locality_name=loc_n, pin_code=pin, full_address=f'{loc_n}, {ct_n}, {st_n} - {pin}',
                    expected_price=price if ptype_sr == 'sale' else 0,
                    rent_amount=price if ptype_sr == 'rent' else 0,
                    price_type=ptype_sr, bhk=bhk, bathrooms=max(1, bhk), balconies=min(2, bhk),
                    builtup_area=area, carpet_area=int(area * 0.82), area_unit=unit,
                    furnishing=furn, rera_id=rera, is_featured=feat, is_verified=(app_st == 'active'),
                    approval_status=app_st, is_sample_demo=True,
                    contact_name=agent_user.full_name, contact_phone=agent_user.phone,
                )
                pr.amenities.add(amenity_objs['24x7 Security'], amenity_objs['Power Backup'])
                PropertyImage.objects.create(property=pr, static_path=img_p, is_primary=True)

        ActivityLog.objects.create(actor='System Seeder', action='Seeded Indian locations & platform baseline records')
        self.stdout.write(self.style.SUCCESS('IndiaPropertyHub MySQL seed completed!'))

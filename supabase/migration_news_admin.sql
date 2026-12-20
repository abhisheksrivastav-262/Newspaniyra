-- Run once in Supabase SQL Editor to make the bundled news shared across devices.
begin;
alter table public.articles add column if not exists source_name text;
alter table public.articles add column if not exists source_url text;
insert into public.locations (name,name_hi,slug,type) values ('Uttar Pradesh','उत्तर प्रदेश','uttar-pradesh','state'),('Chhattisgarh','छत्तीसगढ़','chhattisgarh','state') on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Varanasi','वाराणसी','varanasi','city',(select id from public.locations where slug='uttar-pradesh')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Prayagraj','प्रयागराज','prayagraj','city',(select id from public.locations where slug='uttar-pradesh')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Kanpur','कानपुर','kanpur','city',(select id from public.locations where slug='uttar-pradesh')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Maharajganj','महराजगंज','maharajganj','district',(select id from public.locations where slug='uttar-pradesh')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Paniyara','पनियरा','paniyara','city',(select id from public.locations where slug='maharajganj')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Durg','दुर्ग','durg','district',(select id from public.locations where slug='chhattisgarh')) on conflict (slug) do nothing;
insert into public.locations (name,name_hi,slug,type,parent_id) values ('Bhilai','भिलाई','bhilai','city',(select id from public.locations where slug='durg')) on conflict (slug) do nothing;
insert into public.authors (name,slug,designation) values ('न्यूज़ पनियरा डेस्क','news-paniyara-desk','समाचार डेस्क') on conflict (slug) do nothing;
insert into public.categories (name,name_hi,slug) values ('World','विश्व','world') on conflict (slug) do nothing;
insert into public.categories (name,name_hi,slug) values ('City News','शहर की खबरें','city-news') on conflict (slug) do nothing;
insert into public.articles (title,title_hi,slug,subheadline,content,excerpt,category_id,state_id,city_id,author_id,status,published_at,is_breaking,is_lead,language,source_name,source_url) values (
  'बांग्लादेश में झड़पों में सात लोगों की मौत, 61 घायल','बांग्लादेश में झड़पों में सात लोगों की मौत, 61 घायल','bangladesh-clashes-five-dead-december-20-2026','एसोसिएटेड प्रेस के मुताबिक गোপालগঞ্জ और मदारीपुर जिलों में हुई झड़पों में 60 से अधिक लोग घायल हुए।','एसोसिएटेड प्रेस (AP) की 20 दिसंबर की रिपोर्ट के अनुसार, बांग्लादेश के गोपालগঞ্জ और मदारीपुर जिलों में पूर्व प्रधानमंत्री शेख हसीना के समर्थकों और सुरक्षा बलों के बीच झड़प हुई। रिपोर्ट में कम से कम सात लोगों की मौत और 61 लोगों के घायल होने की जानकारी दी गई है।

रिपोर्ट के मुताबिक प्रदर्शनकारियों ने सड़कों को अवरुद्ध किया था। यह तनाव शेख हसीना की संभावित वापसी की चर्चा के बीच सामने आया। AP ने स्थानीय अखबार प्रथम आलो की रिपोर्ट के आधार पर घायलों और मृतकों की संख्या बताई है।

यह विवरण AP की प्रकाशित रिपोर्ट का संक्षिप्त हिंदी सार है। घटनाक्रम बदल सकता है; नए आधिकारिक अपडेट मिलने पर जानकारी जाँची जानी चाहिए।','एसोसिएटेड प्रेस के मुताबिक गোপालগঞ্জ और मदारीपुर जिलों में हुई झड़पों में 60 से अधिक लोग घायल हुए।',
  (select id from public.categories where slug='world'),null,null,
  (select id from public.authors where slug='news-paniyara-desk'),'published','2026-12-20T08:20:00Z',true,true,'hi','Associated Press (AP)','https://apnews.com/article/db8cfa6577cbd3b181e208b493a5ccf2'
) on conflict (slug) do nothing;
insert into public.articles (title,title_hi,slug,subheadline,content,excerpt,category_id,state_id,city_id,author_id,status,published_at,is_breaking,is_lead,language,source_name,source_url) values (
  'वाराणसी के चोलापुर में नवजात की देखभाल में पिता बने सहारा','वाराणसी के चोलापुर में नवजात की देखभाल में पिता बने सहारा','varanasi-cholapur-kangaroo-mother-care-december-20-2026','अमर उजाला की रिपोर्ट के अनुसार, कम वजन से जन्मी बच्ची को स्वास्थ्य टीम के सहयोग से कंगारू मदर केयर दी गई और उसकी हालत में सुधार हुआ।','अमर उजाला लाइव की 20 दिसंबर की रिपोर्ट के अनुसार, वाराणसी के चोलापुर में कम वजन से जन्मी बच्ची की देखभाल में उसके पिता ने कंगारू मदर केयर अपनाई। रिपोर्ट में कहा गया है कि मां बच्ची की देखभाल करने में असमर्थ थीं।

स्वास्थ्यकर्मियों के प्रशिक्षण और सहयोग से बच्ची की स्थिति में सुधार हुआ। रिपोर्ट के मुताबिक, इस प्रयास को मेडिकल जर्नल द लैंसेट के 19 दिसंबर के विशेष अंक के कवर पर भी जगह मिली।

यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।','अमर उजाला की रिपोर्ट के अनुसार, कम वजन से जन्मी बच्ची को स्वास्थ्य टीम के सहयोग से कंगारू मदर केयर दी गई और उसकी हालत में सुधार हुआ।',
  (select id from public.categories where slug='city-news'),(select id from public.locations where slug='uttar-pradesh'),(select id from public.locations where slug='varanasi'),
  (select id from public.authors where slug='news-paniyara-desk'),'published','2026-12-20T06:26:00Z',false,false,'hi','अमर उजाला लाइव','https://www.amarujala.com/live/uttar-pradesh/up-latest-and-breaking-news-today-in-hindi-live-up-ke-taaja-samachar-2026-12-20'
) on conflict (slug) do nothing;
insert into public.articles (title,title_hi,slug,subheadline,content,excerpt,category_id,state_id,city_id,author_id,status,published_at,is_breaking,is_lead,language,source_name,source_url) values (
  'प्रयागराज माघ मेले की तैयारियां तेज, खाक चौक में भूमि आवंटन शुरू','प्रयागराज माघ मेले की तैयारियां तेज, खाक चौक में भूमि आवंटन शुरू','prayagraj-magh-mela-preparations-december-20-2026','अमर उजाला की 20 दिसंबर की लाइव रिपोर्ट के अनुसार खाक चौक में शिविरों के लिए भूमि आवंटन और पूजन शुरू हुआ; जलस्तर से निर्माण कार्य प्रभावित हैं।','अमर उजाला की 20 दिसंबर की लाइव रिपोर्ट के अनुसार प्रयागराज के खाक चौक में माघ मेले के लिए वैरागी संतों के शिविरों की भूमि आवंटन प्रक्रिया और पूजन शुरू हो गया है।

रिपोर्ट में बताया गया कि गंगा के जलस्तर में उतार-चढ़ाव से घाट, सड़क और पीपा पुलों के निर्माण की गति प्रभावित हुई है।

यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।','अमर उजाला की 20 दिसंबर की लाइव रिपोर्ट के अनुसार खाक चौक में शिविरों के लिए भूमि आवंटन और पूजन शुरू हुआ; जलस्तर से निर्माण कार्य प्रभावित हैं।',
  (select id from public.categories where slug='city-news'),(select id from public.locations where slug='uttar-pradesh'),(select id from public.locations where slug='prayagraj'),
  (select id from public.authors where slug='news-paniyara-desk'),'published','2026-12-20T08:29:00Z',false,false,'hi','अमर उजाला लाइव','https://www.amarujala.com/uttar-pradesh/allahabad/magh-mela-2027-khak-chowk-land-allotment-ghat-construction-2026-12-20'
) on conflict (slug) do nothing;
insert into public.articles (title,title_hi,slug,subheadline,content,excerpt,category_id,state_id,city_id,author_id,status,published_at,is_breaking,is_lead,language,source_name,source_url) values (
  'कानपुर नशामुक्ति केंद्र में भर्ती युवक की मौत, पुलिस जांच कर रही','कानपुर नशामुक्ति केंद्र में भर्ती युवक की मौत, पुलिस जांच कर रही','kanpur-deaddiction-centre-death-investigation-december-20-2026','अमर उजाला की रिपोर्ट में परिजनों के आरोप और पुलिस जांच का जिक्र है; मौत के कारण की पुष्टि जांच के बाद होगी।','अमर उजाला की 20 दिसंबर की रिपोर्ट के अनुसार, कानपुर के चकेरी क्षेत्र के एक नशामुक्ति केंद्र में भर्ती युवक की चार दिन बाद संदिग्ध परिस्थितियों में मौत हो गई।

परिजनों ने शरीर पर चोट के निशान होने और केंद्र प्रबंधन की लापरवाही का आरोप लगाया है। ये आरोप हैं; पुलिस मामले की जांच कर रही है और मौत के कारण की पुष्टि जांच के बाद होगी।

यह समाचार अमर उजाला लाइव की प्रकाशित जानकारी का संक्षिप्त सार है।','अमर उजाला की रिपोर्ट में परिजनों के आरोप और पुलिस जांच का जिक्र है; मौत के कारण की पुष्टि जांच के बाद होगी।',
  (select id from public.categories where slug='city-news'),(select id from public.locations where slug='uttar-pradesh'),(select id from public.locations where slug='kanpur'),
  (select id from public.authors where slug='news-paniyara-desk'),'published','2026-12-20T08:28:00Z',false,false,'hi','अमर उजाला लाइव','https://www.amarujala.com/uttar-pradesh/kanpur/crime/kanpur-man-sent-to-de-addiction-centre-to-quit-alcohol-dies-under-suspicious-circumstances-four-days-later-2026-12-20'
) on conflict (slug) do nothing;
commit;

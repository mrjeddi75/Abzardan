/* ==================== دسته‌ها و رجیستری ==================== */
const CATS=[
  {id:'calc',name:'محاسباتی',icon:'calculator',desc:'محاسبات مالی، سلامت و روزمره'},
  {id:'conv',name:'تبدیل‌ها',icon:'arrow-left-right',desc:'واحدها، تاریخ، رنگ و اعداد'},
  {id:'text',name:'ابزارهای متنی',icon:'type',desc:'شمارش، پاکسازی و پردازش متن'},
  {id:'dev',name:'توسعه‌دهندگان',icon:'code',desc:'JSON، Regex، هش و کد'},
  {id:'css',name:'CSS و طراحی',icon:'paintbrush',desc:'تولید کد CSS با پیش‌نمایش زنده'},
  {id:'img',name:'تصویر',icon:'image',desc:'فشرده‌سازی، تبدیل فرمت، برش و واترمارک عکس — کاملاً در مرورگر'},
  {id:'util',name:'کاربردی',icon:'wrench',desc:'ابزارهای سودمند روزمره'},
  {id:'net',name:'شبکه',icon:'network',desc:'IP، DNS، ساب‌نت و سرعت'},
  {id:'weather',name:'هواشناسی',icon:'cloud-sun',desc:'آب‌وهوای شهرهای ایران و جهان'},
  {id:'time',name:'زمان و تاریخ',icon:'calendar-days',desc:'تقویم شمسی، ساعت و تبدیل تاریخ'},
  {id:'sec',name:'امنیت',icon:'shield',desc:'رمز، رمزنگاری و تولید داده تصادفی'},
  {id:'quiz',name:'آزمون',icon:'graduation-cap',desc:'تعیین سطح انگلیسی، آی‌کیو، علمی، شخصیت و خلاقیت'},
  {id:'fun',name:'سرگرمی',icon:'gamepad-2',desc:'بازی، معما، کوییز و تست‌های سرگرم‌کننده'},
  {id:'fin',name:'مالی و قوانین',icon:'scale',desc:'مالیات، سنوات، دیه و مهریه، کمیسیون، وام و فاکتور'},
  {id:'cmd',name:'دستورات',icon:'terminal',desc:'مرجع دستورات پرکاربرد ویندوز، لینوکس و سیسکو برای متخصصان IT'}
];
const CAT=id=>CATS.find(c=>c.id===id)||CATS[0];
const REGISTRY=[];
function T(id,title,en,desc,cat,icon,kw,mount,extra){
  REGISTRY.push(Object.assign({id,title,en,desc,cat,icon,kw,mount,g:'',x:'',faq:null},extra||{}));
}

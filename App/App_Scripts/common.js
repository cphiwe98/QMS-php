let appUserID = 0,appsUser = 0,clientID = 0,nAdmin = 0,dLastLogin;
let usertype, proID, userName, aType, role, externalUser, userEmail;
let m_nUid,isMan = true,inSession;
let mLocation = false;
let tempID = 0;
let flowID = 0, BizID=0;
$(document).ready(function ()
{
    $("#menuAdmin").hide();
    $("#btnLogout").on("click", function (e) { e.preventDefault(); OnClickLogout(); });
    $("#btnMyProfile").on("click", function (e) { e.preventDefault(); viewProfile(); });


    // Initialise application variables
     appUserID = getCookie('uRID');
     userName = getCookie('Username');
     inSession = getCookie("inSession");
     nAdmin = getCookie("nAccess");
    dLastLogin = getCookie("dLastLogin");
    externalUser = getCookie("externalUser");
    userEmail = getCookie("Email");
    BizID = getCookie("BizID");

    
    if (appUserID) {

        mLocation = true;
        if(!nAdmin)
            nAdmin = 0;

        loadUserMenu(appUserID,parseInt(nAdmin));
        // $.sessionTimeout({
        //
        //     // custom warning message
        //     message: 'Your session is about to expire.',
        //
        //     // keep alive url
        //     //keepAliveUrl: '/keep-alive',
        //
        //     // request type
        //     keepAliveAjaxRequestType: 'POST',
        //
        //     // redirect url
        //     redirUrl:'index.html?logout=true',
        //
        //     // logout url
        //     logoutUrl: '/',
        //
        //     // 15 minutes
        //     warnAfter: 850000,
        //
        //     // 5 minutes
        //     redirAfter: 900000,
        //
        //     // appends time stamp to keep alive url to prevent caching
        //     appendTime: true
        //
        // });
    }

    // toastr.options = {
    //     /**/
    //     "showDuration": "300",
    //     "hideDuration": "1000",
    //     "timeOut": "5000",
    //     "extendedTimeOut": "1000",
    //     "showEasing": "swing",
    //     "hideEasing": "linear",
    //     "showMethod": "slideDown",
    //     "hideMethod": "slideUp"
    // };

    if(!appUserID){appUserID = 0;}

    //if(usertype && usertype != genUser){$("#menuAdmin").show();}

    $(".username").html(userName);
    $(".sys_role").html("Last login :<br/>"+dLastLogin);
    //Set copyright
    $(".copyright").html(new Date().getFullYear() + ' &copy; Business Management Solutions (BMS). Powered by <a href="www.narine.co.za">Narine Technologies</a> ');

    ////////////////////////////////////////////////////////
    //-------- Password Update -----------
    ////////////////////////////////////////////////////////
    $("#btnUpdatePassword").on("click touchstart", function (event) { event.preventDefault(); updateUserPassword(); });

    
    

    $(".securePass").keyup(function () {
        var ucase = new RegExp("[A-Z]+");
        var lcase = new RegExp("[a-z]+");
        var num = new RegExp("[0-9]+");
        console.log("Password");
        if ($("#txtnewPassword").val().length >= 8) {
            $("#8char").removeClass("fa-close");
            $("#8char").addClass("fa-check");
            $("#8char").css("color", "#00A41E");
        } else {
            $("#8char").removeClass("fa-check");
            $("#8char").addClass("fa-close");
            $("#8char").css("color", "#FF0004");
        }

        if (ucase.test($("#txtnewPassword").val())) {
            $("#ucase").removeClass("fa-close");
            $("#ucase").addClass("fa-check");
            $("#ucase").css("color", "#00A41E");
        } else {
            $("#ucase").removeClass("fa-check");
            $("#ucase").addClass("fa-close");
            $("#ucase").css("color", "#FF0004");
        }

        if (lcase.test($("#txtnewPassword").val())) {
            $("#lcase").removeClass("fa-close");
            $("#lcase").addClass("fa-check");
            $("#lcase").css("color", "#00A41E");
        } else {
            $("#lcase").removeClass("fa-check");
            $("#lcase").addClass("fa-close");
            $("#lcase").css("color", "#FF0004");
        }

        if (num.test($("#txtnewPassword").val())) {
            $("#num").removeClass("fa-close");
            $("#num").addClass("fa-check");
            $("#num").css("color", "#00A41E");
        } else {
            $("#num").removeClass("fa-check");
            $("#num").addClass("fa-close");
            $("#num").css("color", "#FF0004");
        }

        if ($("#txtnewPassword").val() == $("#txtConfirmPassword").val()) {
            $("#pwmatch").removeClass("fa-close");
            $("#pwmatch").addClass("fa-check");
            $("#pwmatch").css("color", "#00A41E");
        } else {
            $("#pwmatch").removeClass("fa-check");
            $("#pwmatch").addClass("fa-close");
            $("#pwmatch").css("color", "#FF0004");
        }
    });
});

function padNumber(number) {
    // Convert the number to a string
    var numberString = String(number);
    
    // Pad the string with zeros using padStart()
    var paddedNumber = numberString.padStart(5, '0');
    
    // Return the padded number
    return paddedNumber;
  }

  function addSpaceForThousands(num) {
    // Convert the number to a string
    let numStr = num.toString();

    // Split the string into the integer and decimal parts
    let parts = numStr.split('.');

    // Add a space between every three digits in the integer part
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

    // Join the integer and decimal parts back together
    return parts.join('.');
}
//****************************** */
//===== GIS Functions ======
//****************************** */
let geoList = [];
let geoElement = null;
let elemTag = null;

/**
 * Initializes the autocomplete process for geolocation.
 * @param {HTMLElement} ele - The input element triggering the autocomplete.
 * @param {string} tag - Additional class or tag to apply for styling or identification.
 */
function AutoCompleteGEO(ele, tag) {
    // Initialize variables
    geoList = [];
    geoElement = ele;
    elemTag = tag;

    // Get the input text and check its length
    const text = $(ele).val().trim();
    if (text.length >= 3) {
        const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?text=${encodeURIComponent(text)}&maxSuggestions=5&category=&countryCode=ZA&f=json`;

        // Debounce the API call to limit the rate of requests
        debounce(() => {
            $.ajax({
                type: "GET",
                url: url,
                dataType: "json",
                success: ResponseGEO,
                error: (err) => console.error("Error fetching suggestions:", err),
            });
        }, 300)();
    }
}

/**
 * Processes the autocomplete suggestions returned from the API.
 * @param {Object} data - The API response containing suggestions.
 */
function ResponseGEO(data) {
    clearAutocomplete();

    if (!data?.suggestions?.length) return;

    const parentDiv = $(geoElement).attr("id").replace("txt", "div");
    const dlElementId = $(geoElement).attr("id").replace("txt", "dl");
    const $autoList = $(`#${parentDiv} .input .autocomplete-list`);

    $(geoElement).attr({
        "data-autocomplete": "",
        "list": dlElementId,
    });

    const suggestionsText = data.suggestions.map((opt) => {
        geoList.push({ text: opt.text, magicKey: opt.magicKey });

        // Add option to datalist and item to autocomplete list
        $(`#${dlElementId}`).append(`<option value="${opt.text}">`);
        $autoList.append(`<div class="item ${elemTag}" data-autocomplete-value="${opt.text}">${opt.text}</div>`);

        return opt.text;
    }).join(",");

    $(geoElement).attr("data-autocomplete", suggestionsText);
    $autoList.show();
    $(`#${dlElementId}`).focus();
}

/**
 * Handles the selection of a geolocation suggestion and fetches detailed location data.
 * @param {object} ele - The event triggered by selecting a suggestion.
 */
function GEOSelect(ele) {
    const text = ele.value;
    let idTag = ele.id;
    const magicKey = geoList.find(item => item.text === text)?.magicKey;

    if (!magicKey) return;

    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?magicKey=${encodeURIComponent(magicKey)}&f=json`;

    $.ajax({
        type: "GET",
        url: url,
        dataType: "json",
        success: (result) => {
            const location = result?.candidates?.[0]?.location;
            if (location) {
                $(`#${idTag}GeoX`).val(location.x);
                $(`#${idTag}GeoY`).val(location.y);
            }
            console.log(location.x, location.y)
        },
        error: (err) => console.error("Error fetching location details:", err),
    });

    clearAutocomplete();
}

/**
 * Handles the selection of an address and parses it into components.
 * @param {Event} selection - The event triggered by selecting an address.
 */
function GEOSelectAddress(selection) {
    const text = selection.value;
    const addressParts = text.split(",").map(part => part.trim());

    console.log("Selected Address:", text);
    console.log("Address Components:", addressParts);

    // Update fields with parsed address components (customize as needed)

    const [address, suburb, city, province, postalCode, country] = addressParts.reverse();
    if (country === "ZAF") {
        $("#txtAddress1").val(address);
        $("#txtdSuburb").val(addressParts[3]);
        $("#txtCity").val(city);
        $("#cbProvince").val(province);
        $("#txtdPostal").val(postalCode);
    }

}

/**
 * Clears the autocomplete list and hides it.
 */
function clearAutocomplete() {
    $(".autocomplete-list").empty().hide();
    geoList = [];
}

/**
 * Debounce function to limit the rate of API calls.
 * @param {Function} func - The function to debounce.
 * @param {number} delay - The delay in milliseconds.
 * @returns {Function} - The debounced function.
 */
function debounce(func, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}

//****************************** */
//===== Date Functions ========
//****************************** */
    // Initialize Flatpickr
    //flatpickr(".datePicker", {
    //    dateFormat: "Y-m-d", // Customize the date format
    //    defaultDate: "today", // Set default date to today
    //    minDate: "today", // Restrict past dates
    //    enableTime: false, // Enable time picker (set to true if needed)
    //});

    //flatpickr(".date", {
    //    dateFormat: "Y-m-d", // Customize the date format
    //    defaultDate: "today", // Set default date to today
    //    enableTime: false, // Enable time picker (set to true if needed)
    //});
    
    
    //flatpickr(".date_no_future", {
    //    dateFormat: "Y-m-d", // Customize the date format
    //    maxDate: "today", // Do not allow future dates
    //    enableTime: false // No time picker
    //});
    



function showToast(type, position, msg, title) {
    //console.log(msg);
    let boxPos;
    if (position == 'tl') { boxPos = 'toast-top-left'; }
    if (position == 'tr') { boxPos = 'toast-top-right'; }
    if (position == 'tc') { boxPos = 'toast-top-center'; }
    if (position == 'bl') { boxPos = 'toast-bottom-right'; }
    if (position == 'br') { boxPos = 'toast-bottom-right'; }
    if (position == 'tf') { boxPos = 'toast-top-full-width'; }
    if (position == 'bf') { boxPos = 'toast-bottom-full-width'; }
    toastr.options.positionClass = boxPos;
    toastr[type](msg, title);

}

function onGetCurrentDate(daysToAdd) {
        // Get the current date
    let currentDate = new Date();

    if(daysToAdd){
        // Add the specified number of days
        currentDate.setDate(currentDate.getDate() + daysToAdd);
    }
    
    // Format to SQL date (yyyy-mm-dd)
    let year = currentDate.getFullYear();
    let month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based, add leading zero
    let day = currentDate.getDate().toString().padStart(2, '0'); // Add leading zero

    return `${year}-${month}-${day}`;

}
//****************************** */
//===== General Functions ========
//****************************** */

function isGeneral(inElement,isClass)
{
    let a;
    isClass ? a = "." : a= "#";
    if(usertype == 84){
        $(""+a+""+inElement+"").hide();
        $(".genRep").html("<br/>"+userName);
        isMan = false;
    }
}


function isBoolen(rtString) {
    switch (rtString) {
        case "false":
            return false;
            break;
        case "true":
            return true;
            break;
        case "1":
            return true;
            break;
        default:
            return false;
            break;
    }
}

function cbLookup(inID,cbName,cbClass,inName) {
    let a;
    cbClass ? a = '.' : a='#';
    inName == null ? inName = '' : inName;
    $(a+cbName).html('');
    let fileLocation = "app_data/service.php";

    let data1 = {
        "process": "lookups",
        "inID": inID};
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:fileLocation,
        dataType: "json",
        data: $.param(data1),
        success: function (data) {
            //console.log(data);
            $(a+cbName).append('<option value="0">Select '+inName+'</option>');
            $.each(data,function (i,item) {
                $(a+cbName).append('<option value="' + data[i].RID + '">' + data[i].Name + '</option>')
            });
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function validatePassword(pw) {
          // return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{5,}$/.test(pw);
          // return /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{6,16}$/.test(pw);
         var checkSpecial = /[*@!#%&()^~{}]+/.test(pw),
        checkUpper = /[A-Z]+/.test(pw),
        checkLower = /[a-z]+/.test(pw),
        r = false;

        if (checkUpper && checkLower && checkSpecial) {
            r = true;
        }
        return r;
 }

function getCombo(tName,cbInd,cbDesc1,cbName,cbClass,inName) {
    let a;
    cbClass ? a = '.' : a='#';
    inName == null ? inName = '' : inName;
    $(a+cbName).html('');
    let fileLocation = loginURL;

    let data1 = {
        "process": "getCombo",
        "cbDesc": tName,
        "cbInd": cbInd,
        "cbDesc1": cbDesc1};
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:fileLocation,
        dataType: "json",
        data: $.param(data1),
        success: function (data) {
            //console.log(data);
            $(a+cbName).append('<option value="0">Select '+inName+'</option>');
            $.each(data,function (i,item) {
                $(a+cbName).append('<option value="' + data[i].rid + '">' + data[i].name + '</option>')
            });
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function getComboID(tName,cbInd,cbDesc1,cbName,whereCol,whereID,cbClass,inName) {
    let a;
    cbClass ? a = '.' : a='#';
    inName == null ? inName = '' : inName;
    $(a+cbName).html('');
    let fileLocation = loginURL;

    let data1 = {
        process: "getComboID",
        cbDesc: tName,
        cbInd: cbInd,
        cbDesc1: cbDesc1,
        whereCol: whereCol,
        whereID: whereID};
        //console.log(data1);
    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:fileLocation,
        dataType: "json",
        data: $.param(data1),
        success: function (data) {
            //console.log(data);
            $(a+cbName).append('<option value="0">Select '+inName+'</option>');
            $.each(data,function (i,item) {
                $(a+cbName).append('<option value="' + data[i].rid + '">' + data[i].name + '</option>')
            });
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function getParams(qs) {
    qs = qs.split('+').join(' ');

    let params = {},
        tokens,
        re = /[?&]?([^=]+)=([^&]*)/g;

    while (tokens = re.exec(qs)) {
        params[decodeURIComponent(tokens[1])] = decodeURIComponent(tokens[2]);
    }

    return params;
}
//Truncate string
function strTrunc(str, max, add) {
    add = add || '...';
    return (typeof str === 'string' && str.length > max ? str.substring(0, max) + add : str);
}

function validateEmail($email) {
    let emailReg = /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/;
    return emailReg.test( $email );
}

function RedirectToIndex()
{
    window.location.href = "index.html";
}

function checkSession(inType) {

    let sCookie = getCookie("inSession");
    let uCookie = getCookie("uRID");
    //console.log(sCookie);

    if(sCookie && uCookie) {
        let data = {
            "process": "checkSession",
            "Token": sCookie,
            "RID": uCookie,
            "uType" : inType
        };
        $.ajax({
            type: "POST",
            url: loginURL,
            data: $.param(data),
            dataType: "json",
            success: function (data) {
                if(!data.session){
                    sessionDialog();
                }
            },
            error: OnError
        });
    }else {

        sessionDialog();
    }
}

function sessionDialog()
{
    $('.content-wrapper').addClass("onLogOut");
    const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
            confirmButton: 'btn btn-success',
            cancelButton: 'btn btn-warning'
        },
        buttonsStyling: false,
    });

    swalWithBootstrapButtons.fire({
        title: 'Session',
        text: "Your session is no longer valid",
        type: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Log-In',
        cancelButtonText: 'Log-Out',
        reverseButtons: true
    }).then((result) => {
        if (result.value) {
            clearCookies(); //login.html
        } else if (
            // Read more about handling dismissals
            result.dismiss === Swal.DismissReason.cancel
            
        ) {
            window.location.href = "signin.html";
        }else {
           clearCookies();
        }
        $('.content-wrapper').removeClass("onLogOut");
    })
}

function checkAccess() {
    if(appUserID != 0) {
        let data = {
            process: "getRole",
            nUserID: appUserID
        };
        $.ajax({
            type: "POST",
            url: loginURL,
            data: $.param(data),
            dataType: "json",
            success: setUserMenu,
            error: OnError
        });
    }else {

        //sessionDialog();
    }
}


function viewProfile(){
    window.location.assign("view_staff.html?id="+appUserID+"");
}

function loadUserMenu(inID,nBit) {
    let data = {
        process: "getAccessMenu",
        nIsAdmin : nBit,
        userID : inID
    };
    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: generateMenu,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function generateMenu(menuData) {
    //console.log(menuData);
    const menuContainer = document.createElement('ul'); // Main menu container
    menuContainer.classList.add('menu-inner', 'py-1'); // Add classes for styling

    menuData.forEach(module => {
        // Create the module menu item
        const moduleItem = document.createElement('li');
        moduleItem.classList.add('menu-item');

        // Create the module link
        const moduleLink = document.createElement('a');
        moduleLink.classList.add('menu-link', 'menu-toggle');
        moduleLink.href = '#';

        // Create the icon element
        const icon = document.createElement('i');
        icon.className = `menu-icon tf-icons ${module.iconClass || 'fa fa-circle'}`; // Default icon if not provided

        // Create the text container for the module name
        const moduleText = document.createElement('div');
        moduleText.setAttribute('data-i18n', module.moduleName);
        moduleText.textContent = module.moduleName;

        // Append the icon and text to the module link
        moduleLink.appendChild(icon);
        moduleLink.appendChild(moduleText);

        // Append the link to the module item
        moduleItem.appendChild(moduleLink);

        // Check if there are submodules
        if (module.subModules && module.subModules.length > 0) {
            const subMenu = document.createElement('ul'); // Sub-menu container
            subMenu.classList.add('menu-sub');

            module.subModules.forEach(subModule => {
                const subModuleItem = document.createElement('li'); // Submodule item
                subModuleItem.classList.add('menu-item');

                const subModuleLink = document.createElement('a'); // Submodule link
                subModuleLink.href = subModule.url || '#';
                subModuleLink.classList.add('menu-link');

                const subModuleText = document.createElement('div'); // Submodule text container
                subModuleText.setAttribute('data-i18n', subModule.name);
                subModuleText.textContent = subModule.name;

                subModuleLink.appendChild(subModuleText); // Add text to the link
                subModuleItem.appendChild(subModuleLink); // Add link to the submodule item
                subMenu.appendChild(subModuleItem); // Add submodule item to the sub-menu

                // Add click event listener for submodules
                // subModuleLink.addEventListener('click', function (e) {
                //     e.preventDefault(); // Prevent default link navigation
                //     highlightMenuItem(subModuleItem);
                // });
            });

            moduleItem.appendChild(subMenu); // Add the sub-menu to the module item
        }

        menuContainer.appendChild(moduleItem); // Add module item to the menu container
    });

    // Append the menu container to the DOM (assuming there's a container with id 'mnMenu')
    const appMenu = document.getElementById('ulMenu');
    if (appMenu) {
        appMenu.appendChild(menuContainer);
    }
}

// Function to handle highlighting the selected menu item
function highlightMenuItem(selectedItem) {
    // Remove 'active' class from all submenu items
    const allSubItems = document.querySelectorAll('.menu-sub .menu-item');
    allSubItems.forEach(item => item.classList.remove('active'));

    // Add 'active' class to the clicked submenu item
    selectedItem.classList.add('active');
}

////////////////////////////////////////////////////////
//---------------- System Notes  -----------------------
////////////////////////////////////////////////////////

function addNote(intxtID,intype,refID,inNoteDiv){
    if( $("#"+intxtID+"").val() == '' ){
        showToast('warning','tr',"Please enter some notes first","Missing Notes");
        return;
    }
    let data = {
        "process": "addNote",
        Note: $("#"+intxtID+"").val(),
        TypeID: intype,
        RefID: refID,
        updateID: appUserID
    };
    //console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data1) {
            let data = data1[0];
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
                viewNotes(refID,intype,inNoteDiv);
            }else {
                showToast(data.type,'tc',data.msg,data.title);
            }
            $('.mdlNote').modal('hide');
            viewNotes(refID,intype,inNoteDiv);
            $("#"+intxtID+"").val('');
        },
        error : OnError
    });
}

function viewNotes(refID,typeID,inNoteDiv){
    let data = {
        "process": "getNotes",
        RefID: refID,
        TypeID: typeID,
    };
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            $("#"+inNoteDiv+"_lbl").html(data.length);
            $("#"+inNoteDiv+"").html('');
            $("#"+inNoteDiv+"").html(generateTimeline(data));
            //for (let i = 0; i < data.length; i++) {
            //    //$("#"+inNoteDiv+"").append(noteItem(data[i].Username,data[i].DateCaptured,data[i].Notes));
            //}
        },
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function noteItem(strUser,nDate,nMessage) {
    return  '<li class="d-flex mb-4 pb-1">' +
    '          <div class="avatar flex-shrink-0 me-3">' +
    '             <span class="avatar-initial rounded bg-label-primary">' +
    '               <i class="fa fa-info-circle"></i>' +
    '             </span>' +
    '          </div>' +
    '          <div class="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">' +
    '            <div class="me-2">' +
    '              <h6 class="mb-0">'+strUser+'</h6>' +
    '              <div class="user-progress">' +
    '              <small class="mb-0">'+nDate+'</small>' +
    '               </div>' +
    '               <small class="text-muted">'+nMessage+'</small>' +
    '             </div>' +
    '           </div>' +
    '         </li>';
}

function generateTimeline(notes) {
    if (!Array.isArray(notes) || notes.length === 0) {
        return '';
    }

    let timelineHTML = '<div class="row"><div class="container">';
    
    notes.forEach((note, index) => {
        const isOdd = index % 2 === 0;
        const stepNumber = index + 1;
        
        // Add note section
        if (isOdd) {
            // Left-aligned note (odd indices)
            timelineHTML += `
                <div class="row align-items-center how-it-works d-flex">
                    <div class="col-2 text-center ${index === notes.length - 1 ? 'top' : index === 0 ? 'bottom' : 'full'} d-inline-flex justify-content-center align-items-center">
                        <div class="circle font-weight-bold">${stepNumber}</div>
                    </div>
                    <div class="col-6">
                        <h5>${note.Username}</h5>
                        <p>${note.Notes}</p>
                        <span class="vertic Jal-timeline-element-date">${note.DateCaptured}</span>
                    </div>
                </div>
            `;
        } else {
            // Right-aligned note (even indices)
            timelineHTML += `
                <div class="row align-items-center justify-content-end how-it-works d-flex">
                    <div class="col-6 text-right">
                        <h5>${note.Username}</h5>
                        <p>${note.Notes}</p>
                        <span class="vertic Jal-timeline-element-date">${note.DateCaptured}</span>
                    </div>
                    <div class="col-2 text-center ${index === notes.length - 1 ? 'top' : 'full'} d-inline-flex justify-content-center align-items-center">
                        <div class="circle font-weight-bold">${stepNumber}</div>
                    </div>
                </div>
            `;
        }
        
        // Add timeline connector if not the last note
        if (index < notes.length - 1) {
            if (isOdd) {
                // Connector for odd to even (left to right)
                timelineHTML += `
                    <div class="row timeline">
                        <div class="col-2">
                            <div class="corner top-right"></div>
                        </div>
                        <div class="col-8">
                            <hr/>
                        </div>
                        <div class="col-2">
                            <div class="corner left-bottom"></div>
                        </div>
                    </div>
                `;
            } else {
                // Connector for even to odd (right to left)
                timelineHTML += `
                    <div class="row timeline">
                        <div class="col-2">
                            <div class="corner right-bottom"></div>
                        </div>
                        <div class="col-8">
                            <hr/>
                        </div>
                        <div class="col-2">
                            <div class="corner top-left"></div>
                        </div>
                    </div>
                `;
            }
        }
    });
    
    timelineHTML += '</div></div>';
    return timelineHTML;
}

function getAudit(Mod,RefID,inNoteDiv){
    let data = {
        "process": "getAudit",
        Module: Mod,
        RefID: RefID,
    };
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            //console.log(data);

            $("#"+inNoteDiv+"_lbl").html(data.length);
            $("#"+inNoteDiv+"").html('');
            for (let i = 0; i < data.length; i++) {
                $("#"+inNoteDiv+"").append(auditItem(data[i].Action,data[i].DESCRIPTION,data[i].EventDate,data[i].Username));

            }
        },
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function auditItem(nAction,nDesc,nDate,nUser) {
    return  '<div class="vertical-timeline-item vertical-timeline-element">' + 
    '                            <div>' + 
    '                                <span class="vertical-timeline-element-icon bounce-in">' + 
    '                                    <i class="badge badge-dot badge-dot-xl badge-success"></i>' + 
    '                                </span>' + 
    '                                <div class="vertical-timeline-element-content bounce-in">' + 
    '                                    <h4 class="timeline-title">'+nAction+' by '+nUser+'</h4>' + 
    '                                    <p>'+nDesc+' <a href="javascript:void(0);" data-abc="true">'+nDate+'</a></p>' + 
    '                                    <span class="vertical-timeline-element-date">9:30 AM</span>' + 
    '                                </div>' + 
    '                            </div>' + 
    '                        </div>' ;
}

function getParcelActivity(RefID,inNoteDiv){
    let data = {
        "process": "getParcelActivity",
        RefID: RefID
    };
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data);

            $("#"+inNoteDiv+"_lbl").html(data.length);
            $("#"+inNoteDiv+"").html('');
            for (let i = 0; i < data.length; i++) {
                $("#"+inNoteDiv+"").append(
                    activityItem(
                        data[i].heading,
                        data[i].Comments,
                        data[i].EventShortDate,
                        data[i].EventTime)
                    );

            }
        },
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function activityItem(header,notes,nDate,nTime) {
    return  '<div class="vertical-timeline-item vertical-timeline-element">' + 
    '                            <div>' + 
    '                                <span class="vertical-timeline-element-icon bounce-in">' + 
    '                                    <i class="badge badge-dot badge-dot-xl badge-success"></i>' + 
    '                                </span>' + 
    '                                <div class="vertical-timeline-element-content bounce-in">' + 
    '                                    <h4 class="timeline-title">'+header+'</h4>' + 
    '                                    <p>'+notes+' <a href="javascript:void(0);" data-abc="true">'+nDate+'</a></p>' + 
    '                                    <span class="vertical-timeline-element-date">'+nTime+'</span>' + 
    '                                </div>' + 
    '                            </div>' + 
    '                        </div>' ;
}
////////////////////////////////////////////////////////
//------------- System Error Handling  ----------------/
////////////////////////////////////////////////////////

function OnError(XMLHttpRequest)
{
    UnBlockUI();
    //console.log(XMLHttpRequest);
    //alert("The server seems to have malfunctioned.<br/><br/>Code:" + XMLHttpRequest.status + "<br/>Status: " + XMLHttpRequest.statusText + "<br/>Debug: " + XMLHttpRequest.responseText);
    Swal.fire(
        'Server Error',
        'Code:' + XMLHttpRequest.status + '<br/>' + XMLHttpRequest.responseText+'',
        'error'
    );
}

function OnClickLogout()
{
    $('.content-wrapper').addClass("onLogOut");
    const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
            confirmButton: 'btn btn-success',
            cancelButton: 'btn btn-danger'
        },
        buttonsStyling: false,
    });

    swalWithBootstrapButtons.fire({
        title: 'LogOut?',
        text: "Are you sure you want to logout",
        type: 'question',
        showCancelButton: true,
        confirmButtonText: 'Logout',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
        allowOutsideClick: false
    }).then((result) => {
        if (result.value) {
            LogoutSession();
        }
        $('.content-wrapper').removeClass("onLogOut");
    })
}

function LogoutSession()
{
    let data =
        {
            "process": "logout",
            "nRID": appUserID
        };

    $.ajax({
        type: "POST",
        url: loginURL,
        data: $.param(data),
        dataType: "json",
        success: function (data) {
            clearCookies();
        },
        error: OnError
    });
}

function clearCookies() {
    // Get all cookies
    const cookies = document.cookie.split(";");

    // Iterate through each cookie and delete it
    for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    }
    window.location = "./signin.html";
}

////////////////////////////////////////////////////////
//--------------- Cookie management  ------------------/
////////////////////////////////////////////////////////

/**
 * Retrieves a cookie value by its name from the document's cookies
 * @param {string} name - The name of the cookie to retrieve
 * @returns {string|null} The cookie value if found, null otherwise
 * @throws {Error} If name parameter is invalid
 */
function getCookie(name) {
    if (!name || typeof name !== 'string') {
        throw new Error('Cookie name must be a non-empty string');
    }

    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    
    return cookies
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith(nameEQ))
        ?.substring(nameEQ.length)
        ?.trim()
        ?.split('+')
        .map(part => decodeURIComponent(part))
        .join(' ') || null;
}

/**
 * Sets a cookie with the specified name, value, and options
 * @param {string} name - The name of the cookie
 * @param {string} value - The value to store in the cookie
 * @param {number} [days] - Optional number of days until the cookie expires
 * @throws {Error} If name or value parameters are invalid
 */
function setCookie(name, value, days) {
    if (!name || typeof name !== 'string') {
        throw new Error('Cookie name must be a non-empty string');
    }
    if (value === undefined || value === null) {
        throw new Error('Cookie value cannot be null or undefined');
    }

    // Encode the value to handle special characters
    const encodedValue = encodeURIComponent(String(value));
    
    let cookieString = `${name}=${encodedValue}; path=/; SameSite=Strict`;
    
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        cookieString += `; expires=${date.toUTCString()}`;
    }

    // Add Secure flag if on HTTPS
    if (window.location.protocol === 'https:') {
        cookieString += '; Secure';
    }

    document.cookie = cookieString;
}

/**
 * Deletes a specific cookie by setting its expiration to a past date
 * @param {string} name - The name of the cookie to delete
 * @throws {Error} If name parameter is invalid
 */
function eraseCookie(name) {
    if (!name || typeof name !== 'string') {
        throw new Error('Cookie name must be a non-empty string');
    }
    
    // Use same path and security settings as setCookie
    let cookieString = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Strict`;
    
    if (window.location.protocol === 'https:') {
        cookieString += '; Secure';
    }
    
    document.cookie = cookieString;
}

/**
 * Deletes all cookies in the current domain
 * @returns {number} The number of cookies deleted
 */
function eraseAllCookies() {
    const cookies = document.cookie.split(';');
    let count = 0;
    
    for (let cookie of cookies) {
        const cookieName = cookie.split('=')[0].trim();
        if (cookieName) {
            eraseCookie(cookieName);
            count++;
        }
    }
    
    return count;
}

/**
 * Creates a Promise that resolves after the specified delay
 * @param {number} ms - The number of milliseconds to wait
 * @returns {Promise<void>} A promise that resolves after the specified delay
 * @throws {Error} If ms is not a positive number
 */
function wait(ms) {
    if (!Number.isInteger(ms) || ms < 0) {
        throw new Error('Wait time must be a positive number');
    }
    return new Promise(resolve => setTimeout(resolve, ms));
}
//======================================================
//********* Ajaz Loading   *****************************
//======================================================

function BlockUI()
{
    $(".saveAction").hide();
    $.blockUI({
        theme: false,
        centerX: true,
        centerY: true,
        message: '<img src="assets/img/loader.gif" />',
        css: {
            padding: 0,
            margin: 0,
            textAlign: 'center',
            color: '#000',
            border: 'none',
            backgroundColor: 'transparent',
            cursor: 'default'
        },
        overlayCSS: {
            backgroundColor: '#7f8c8d',
            opacity: 0.7,
            cursor: 'wait'
        }
    });
}

function UnBlockUI()
{
    $(".saveAction").show();
    $.unblockUI();
}

(function ($) {
    const defaults = {
        processingImage: '../img/processing.gif',
        loadingImage: '../img/divLoading.gif'
    };

    $.fn.Loading = function (options) {
        const settings = $.extend({}, defaults, options);
        return this.each(function() {
            $(this).children().hide();
            $(this).append(`<img src='${settings.processingImage}' class='loading-indicator center-block' />`);
        });
    };

    $.fn.LabelLoading = function (options) {
        const settings = $.extend({}, defaults, options);
        return this.each(function() {
            $(this).children().hide();
            $(this).append(`<img src='${settings.loadingImage}' class='label-loading center-block' />`);
        });
    };

    $.fn.StatsLoading = function (options) {
        const settings = $.extend({}, defaults, options);
        return this.each(function() {
            $(this).children().hide();
            $(this).append(`<img src='${settings.loadingImage}' class='stats-loading' />`);
        });
    };

    $.fn.stopLoading = function () {
        return this.each(function() {
            $(this).children(":visible").remove();
            $(this).children().show();
        });
    };
})(jQuery);
//======================================================
//********* Helper Fuctios *****************************
//======================================================
function getRandomColor() {
    var letters = '0123456789ABCDEF';
    var color = '#';
    for (var i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

function onDisableForm(inFrm,nBool) {
    $('#'+inFrm+' input, #frmDelivery select, #frmDelivery textarea').prop('disabled', nBool);
}
//======================================================
//********* End Task Fuctions **************************
//======================================================

////////////////////////////////////
//---- Update User Password --------
////////////////////////////////////

function updateUserPassword() {
    if( $("#txtCurrentPassword").val() == "" ){
        showToast('warning','tr',"Please enter your current password","Current Password");
        return;
    }

    if( $("#txtPassword").val() == "" || $("#txtPasswordConfirm").val() ==""){
        showToast('warning','tr',"Please enter new password","Password ");
        return;
    }

    if( $("#txtPassword").val() !== $("#txtPasswordConfirm").val()){
        showToast('warning','tr',"Passwords entered do not match","Password ");
        return;
    }
    let data = {
        "process": "updatePassword",
        "memberID": appUserID,
        "strCurPassword": $("#txtCurrentPassword").val(),
        "strNewPassword": $("#txtConfirmPassword").val()
    };

    console.log(data);
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data);
                Swal.fire(
                    ''+data[0].title+'',
                    ''+data[0].msg+'',
                    ''+data[0].type+''
                );

                $('#EditPassword').modal('toggle');

        },
        error : OnError
    });
}

//======================================================
//********* End Task Fuctions **************************
//======================================================

function IsNumber(n) {
    return !isNaN(parseFloat(n)) && isFinite(n);
}

function GetTwoDigitValue(v) {
    return v < 10 ? '0' + v : '' + v; // ('' + v) for string result
}

function ValidateID(idNumber) {

    var ret = new Object();

    // assume everything is correct and if it later turns out not to be, just set this to false
    var correct = true;

    //Ref: http://www.sadev.co.za/content/what-south-african-id-number-made
    // SA ID Number have to be 13 digits, so check the length
    if (idNumber.length != 13 || !IsNumber(idNumber)) {
        ret['code'] = 0;
        ret['error'] = 'Input not a valid ID number';
        return ret;
    }

    // get first 6 digits as a valid date
    var tempDate = new Date(idNumber.substring(0, 2), idNumber.substring(2, 4) - 1, idNumber.substring(4, 6));

    var id_date = tempDate.getDate();
    var id_month = tempDate.getMonth();
    var id_year = tempDate.getFullYear();

    //var fullDate = id_date + "-" + (id_month + 1) + "-" + id_year;
    var fullDate = id_year + "-" + GetTwoDigitValue(id_month + 1) + "-" + GetTwoDigitValue(id_date);

    if (!((tempDate.getYear() == idNumber.substring(0, 2)) && (id_month == idNumber.substring(2, 4) - 1) && (id_date == idNumber.substring(4, 6)))) {
        ret['code'] = 0;
        ret['error'] = 'Invalid date section (YYMMDD)';
        return ret;
    }

    // get the gender
    var genderCode = idNumber.substring(6, 10);
    var gender = parseInt(genderCode) < 5000 ? 1 : 2;
    var genderDesc = parseInt(genderCode) < 5000 ? "Female" : "Male";

    // get country ID for citzenship
    var citzenship = parseInt(idNumber.substring(10, 11)) == 0 ? 1 : 2;
    var citzenshipDesc = parseInt(idNumber.substring(10, 11)) == 0 ? "South African" : "Permanent Resident";

    // apply Luhn formula for check-digits
    var tempTotal = 0;
    var checkSum = 0;
    var multiplier = 1;
    for (var i = 0; i < 13; ++i) {
        tempTotal = parseInt(idNumber.charAt(i)) * multiplier;
        if (tempTotal > 9) {
            tempTotal = parseInt(tempTotal.toString().charAt(0)) + parseInt(tempTotal.toString().charAt(1));
        }
        checkSum = checkSum + tempTotal;
        multiplier = (multiplier % 2 == 0) ? 1 : 2;
    }
    if ((checkSum % 10) != 0) {
        ret['code'] = 0;
        ret['error'] = 'Check digit is not valid';
        return ret;
    };

    ret['code'] = 1;
    ret['dob'] = fullDate;
    ret['gender'] = gender;
    ret['genderDesc'] = genderDesc;
    ret['citizen'] = citzenship;
    ret['citizenDesc'] = citzenshipDesc;
    return ret;
}

// $('.cbSearch').select2({
//     dropdownParent: $(".isBusiness")
// });

function printResult(inDIV) {
    var DocumentContainer = document.getElementById(inDIV);
    var WindowObject = window.open('', "PrintWindow", "width=800,height=650,top=50,left=50,toolbars=no,scrollbars=yes,status=no,resizable=yes");
    WindowObject.document.writeln(DocumentContainer.innerHTML);
    WindowObject.document.close();
    WindowObject.focus();
    WindowObject.print();
}

function addDecimals(num) {
    return num.toFixed(2);
  }

  function onPDFsave(inDIV) {
    // Ensure that html2canvas is available
    if (typeof html2canvas !== 'function') {
        console.error('html2canvas is not available.');
        return;
    }

    // Use html2canvas to capture the content of the specified element
    html2canvas(document.querySelector('#'+inDIV+' .modal-body')).then(function(canvas) {
        // Convert the canvas to a data URL in PNG format
        var imgData = canvas.toDataURL('image/png');
        
        // Open a new window
        var printWindow = window.open('', '_blank');
        
        // Write the HTML content to the new window
        printWindow.document.write('<html><head><title>Invoice</title>');
        printWindow.document.write('<style>body { margin: 0; text-align: center; }</style>'); // Center the image and remove margins
        printWindow.document.write('</head><body>');
        printWindow.document.write('<img src="' + imgData + '" style="width: 100%;"/>'); // Adjust the image size to fit the window
        printWindow.document.write('</body></html>');
        
        // Close the document to ensure the window content is fully loaded before printing
        printWindow.document.close();
        
        // Print the content of the new window
        printWindow.print();
        
        // Close the print window after printing
        printWindow.onafterprint = function() {
            printWindow.close();
        };
    }).catch(function(error) {
        // Log any errors to the console
        console.error('Error generating the PDF:', error);
    });
}

function generateQuotePDF(inDIV, inFileName, layout = 'portrait') {
    const element = document.getElementById(inDIV);
    
    const opt = {
        margin: [0.5, 0.5, 15, 0.5],
        filename: inFileName + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2,
            useCORS: true,
            letterRendering: true // Improves text rendering
        },
        jsPDF: { 
            unit: 'mm',
            format: 'a4',
            orientation: layout
        },
        pagebreak: {
            mode: ['avoid-all', 'css', 'legacy'],
            avoid: ['tr', '.ItemHeader', 'td', 'th']
        }
    };

    const style = document.createElement('style');
    style.textContent = `
        #${inDIV} table {
            border-collapse: collapse !important;
            table-layout: fixed !important;
            width: 100% !important;
        }
        #${inDIV} tr, #${inDIV} td, #${inDIV} th {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
            page-break-before: auto !important;
            font-size: 8px !important;
            padding: 1px 3px !important;
            margin: 0 !important;
            line-height: 1.2 !important;
        }
        .ItemHeader {
            page-break-inside: avoid !important;
            font-size: 11px !important;
        }
        #${inDIV} {
            font-size: 10px !important;
            margin-bottom: 20mm !important;
        }
    `;
    
    try {
        document.head.appendChild(style);
        BlockUI();
        
        return html2pdf()
            .from(element)
            .set(opt)
            .toPdf()
            .get('pdf')
            .then((pdf) => {
                const pageCount = pdf.internal.getNumberOfPages();
                for(let i = 1; i <= pageCount; i++) {
                    pdf.setPage(i);
                    pdf.setFontSize(4); // Set font size to 8px
                    pdf.setTextColor(128, 128, 128);
                    const pageSize = pdf.internal.pageSize;
                    pdf.text(
                        'Page ' + i + ' of ' + pageCount, 
                        pageSize.getWidth() / 2,
                        pageSize.getHeight() - 10,
                        {align: 'center'}
                    );
                }
                return pdf;
            })
            .save()
            .then(() => {
                showToast("success", "tr", "PDF has been generated successfully!", "Success");
            });
    } catch (error) {
        showToast("error", "tr", "Error generating PDF: " + error, "Error");
        console.error('PDF generation error:', error);
    } finally {
        document.head.removeChild(style);
        UnBlockUI();
    }
}

function calculateVolumetricWeight(length, width, height, divisor = 5000) {
    // Validate the inputs
    if (isNaN(length) || isNaN(width) || isNaN(height) || isNaN(divisor)) {
        console.error("Invalid input: Please provide valid numbers for length, width, height, and divisor.");
        return null;
    }

    // Calculate the volumetric weight
    let volumetricWeight = (length * width * height) / divisor;

    // Return the result
    return volumetricWeight.toFixed(2);
}

   // Encryption function
   function encrypt(input) {
    // Convert the input to a Base64 string
        const base64 = btoa(input);

        // Make the Base64 string URL-safe
        const urlSafeEncoded = base64
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/, "");

        return urlSafeEncoded;
        }

        // Decryption function
    function decrypt(encodedInput) {
        // Convert URL-safe Base64 back to standard Base64
        const base64 = encodedInput.replace(/-/g, "+").replace(/_/g, "/");

        // Decode the Base64 string to get the original input
        const decoded = atob(base64);

        return decoded;
      }

      function onGetStatus(inID) {
        let d = parseInt(inID);
        switch(d){
            case 1:
                return "Pending";
            case 2:
                return "Accepted";
            case 3:
                return "Rejected";
            default:
                return "Invoiced";
        }
    }
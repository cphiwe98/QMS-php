"use strict";
!function(l) {
    function e() {
        this.$body = l("body"),
            this.$modal = l("#leave-modal"),
            this.$detailsmodal = l("#leave-details-modal"),
        this.$calendar = l("#calendar"),
        this.$formEvent = l("#new-leave-form"),
        this.$btnNewEvent = l("#btn-new-event"),
        this.$btnDeleteEvent = l("#btn-delete-event"),
        this.$btnSaveLeave = l("#btn-save-leave"),
        this.$modalTitle = l("#modal-title"),
        this.$calendarObj = null,
        this.$selectedEvent = null,
        this.$newEventData = null
    }

    e.prototype.onEventClick = function (e) {
        const event1 = e.event.extendedProps;
        console.log("event: ", event1);

        const event = e.event;
        console.log("event: ", event);
        const status = event.extendedProps.status;

        if (status == "Pending") {
            l("#txtStatusID").val(event.extendedProps.statusID);
            l("#txtLeaveRID").val(event.extendedProps.RID);
            l("#lblApplicant").text(event.extendedProps.applicant);
            l("#lblLeaveType").text(event.extendedProps.leaveType);
            l("#lblStartDate").text(event.extendedProps.startDate);
            l("#lblEndDate").text(event.extendedProps.endDate);
            l("#lblDocument").text(event.extendedProps.fileName);
            l("#docLink").attr("href", 'plugin/' + event.extendedProps.fileName);
            l("#docLink").text(event.extendedProps.originalFileName);
            l("#btnApprove").prop("disabled", false);
            l("#btnDecline").prop("disabled", false);
            this.$detailsmodal.show();
        }
        else if (status != "Pending") {

            l("#lblApplicant").text(event.extendedProps.applicant);
            l("#lblLeaveType").text(event.extendedProps.leaveType);
            l("#lblStartDate").text(event.extendedProps.startDate);
            l("#lblEndDate").text(event.extendedProps.endDate);
            l("#lblDocument").text(event.extendedProps.fileName);
            l("#docLink").attr("href", 'plugin/' + event.extendedProps.fileName);
            l("#docLink").text(event.extendedProps.originalFileName);
                       
            l("#btnApprove").prop("disabled", true);
            l("#btnDecline").prop("disabled", true);
            
            if (status == "Declined") {
            const reason = event.extendedProps.reason;

            if (reason && reason.trim() !== "") {
                 l("#txtLMComment").val(reason);
            } else {
                 l("#txtLMComment").val("No comment provided.");
            }
            l("#txtLMComment").prop("disabled", true);
            } else {
                l("#txtLMComment").val("");
                l("#txtLMComment").prop("disabled", false);
            }

           if (event.extendedProps.applicantComments && event.extendedProps.applicantComments.trim() !== "") {
              l("#lblUserLeaveNotes").text("Applicant's Notes: " + event.extendedProps.applicantComments);
              l("#lblUserLeaveNotes").show();
           } else {
              l("#lblUserLeaveNotes").hide();
           }

            this.$detailsmodal.show();
        }
        else {
          this.$formEvent[0].reset(),
        this.$formEvent.removeClass("was-validated"),
        this.$newEventData = null,
        this.$btnDeleteEvent.show(),
        this.$modalTitle.text("Edit Event"),
        this.$modal.show(),
        this.$selectedEvent = e.event,
        l("#txtStartDate").val(this.$selectedEvent.title),
        l("#txtEndDate").val(this.$selectedEvent.title),
        l("#cbLeaveType").val(this.$selectedEvent.classNames[0])
        }
        
        
    };

    e.prototype.onSelect = function (e) {
        console.log("e: ", e);
        this.$formEvent[0].reset(),
        this.$formEvent.removeClass("was-validated"),
        this.$selectedEvent = null,
        this.$newEventData = e,
        this.$btnDeleteEvent.hide(),
        this.$modalTitle.text("Add Leave"),
        this.$modal.show(),
        this.$calendarObj.unselect()
    };
    e.prototype.init = function () {
        var a = this;
        this.$modal = new bootstrap.Modal(document.getElementById("leave-modal"), { keyboard: !1 });
        this.$detailsmodal = new bootstrap.Modal(document.getElementById("leave-details-modal"), { keyboard: !1 });

        var defaultEvents = [];  // Empty array for default events

        // Fetch leave data
        getLMCalendarlLeave().then(function (data) {
            console.log("got in here calendar data: ", data);
            
            if (Array.isArray(data) && data.length > 0) {
                console.log("got in here calendar");
                defaultEvents = data.map(function (event) {
                    let statusClass = '';

                    // Assign class based on status
                    switch (event.Status) {
                        case "Pending":
                            statusClass = "bg-warning"; 
                            break;
                        case "Declined":
                            statusClass = "bg-danger"; 
                            break;
                        case "Approved":
                            statusClass = "bg-success"; 
                            break;
                        default:
                            statusClass = "bg-secondary"; 
                            break;
                    }
                    return {
                        title: event.Applicant + ': ' + event.LeaveType,
                        start: event.StartDate,  
                        end: event.EndDate,      
                        className: statusClass,
                        extendedProps: {
                            RID: event.RID,
                            leaveDays: event.LeaveDays,
                            approver: event.Approver,
                            approverComment: event.ApproverComment,
                            leaveType: event.LeaveType,
                            status: event.Status,
                            startDate: event.StartDate,
                            endDate: event.EndDate,
                            applicant: event.Applicant,
                            statusID: event.StatusID,
                            fileName: event.FileName,
                            originalFileName: event.OriginalFileName,
                            reason: event.Reason,
                            applicantComments: event.applicantComments,
                        }
                    };
                });
            }

            // Initialize FullCalendar with events
            a.$calendarObj = new FullCalendar.Calendar(a.$calendar[0], {
                slotDuration: "00:15:00",
                slotMinTime: "08:00:00",
                slotMaxTime: "19:00:00",
                themeSystem: "bootstrap",
                bootstrapFontAwesome: !1,
                buttonText: { today: "Today", month: "Month", week: "Week", day: "Day", list: "List", prev: "Prev", next: "Next" },
                initialView: "dayGridMonth",
                handleWindowResize: !0,
                height: l(window).height() - 200,
                headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth" },
                initialEvents: defaultEvents,  // Use the fetched events or default empty array
                editable: !0,
                droppable: !0,
                selectable: !0,
                dateClick: function (e) {
                    a.onSelect(e)
                },
                eventClick: function (e) {
                    console.log("a.onEventClick(e): ", a.onEventClick(e));
                    console.log("a.onEventClick(e) a: ", a);
                    console.log("a.onEventClick(e) e: ", e);
                    a.onEventClick(e)
                }
            });

            // Render the calendar
            a.$calendarObj.render();
        }).catch(function (error) {
            console.error("Error loading leave data:", error);
            // Initialize calendar even if there is an error fetching leave data
            a.$calendarObj = new FullCalendar.Calendar(a.$calendar[0], {
                slotDuration: "00:15:00",
                slotMinTime: "08:00:00",
                slotMaxTime: "19:00:00",
                themeSystem: "bootstrap",
                bootstrapFontAwesome: !1,
                buttonText: { today: "Today", month: "Month", week: "Week", day: "Day", list: "List", prev: "Prev", next: "Next" },
                initialView: "dayGridMonth",
                handleWindowResize: !0,
                height: l(window).height() - 200,
                headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth" },
                initialEvents: [],  // Default to empty events if there is an error fetching data
                editable: !0,
                droppable: !0,
                selectable: !0,
                dateClick: function (e) {
                    a.onSelect(e)
                },
                eventClick: function (e) {
                    a.onEventClick(e)
                }
            });
            a.$calendarObj.render();
        });

        // Event listener for new leave form
        this.$btnNewEvent.on("click", function (e) {
            a.onSelect({ date: new Date(), allDay: !0 })
        });

        // Submit form event for new leave
        this.$formEvent.on("submit", function (e) {
            e.preventDefault();
            var t, n = a.$formEvent[0];
            if (n.checkValidity()) {
                if (a.$selectedEvent) {
                    a.$selectedEvent.setProp("txtStartDate", l("#txtStartDate").val());
                    a.$selectedEvent.setProp("txtEndDate", l("#txtEndDate").val());
                    a.$selectedEvent.setProp("classNames", [l("#cbLeaveType").val()]);
                } else {
                    t = {
                        title: l("#txtStartDate").val(),
                        start: a.$newEventData.date,
                        allDay: a.$newEventData.allDay,
                        className: l("#cbLeaveType").val()
                    };
                    a.$calendarObj.addEvent(t);
                }
                a.$modal.hide();
            } else {
                e.stopPropagation();
                n.classList.add("was-validated");
            }
        });

        // Delete event listener
        l(a.$btnDeleteEvent.on("click", function (e) {
            if (a.$selectedEvent) {
                a.$selectedEvent.remove();
                a.$selectedEvent = null;
                a.$modal.hide();
            }
        }));
    };

    l.CalendarApp = new e;
    l.CalendarApp.Constructor = e;
}(window.jQuery);

window.jQuery.CalendarApp.init();
